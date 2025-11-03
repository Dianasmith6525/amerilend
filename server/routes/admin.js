const express = require('express');
const { Op } = require('sequelize');
const { User, LoanApplication, Loan, Document, CreditReport, IncomeVerification, AuditLog, ProcessingFee } = require('../models');
const { authenticateToken, authorizeRoles, auditLog } = require('../middleware/auth');
const emailService = require('../services/emailService');

const router = express.Router();

// Apply admin/underwriter authorization to all routes
router.use(authenticateToken);
router.use(authorizeRoles('admin', 'underwriter'));

// Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      totalApplications,
      totalLoans,
      pendingApplications,
      activeLoans,
      totalLoanAmount
    ] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      LoanApplication.count(),
      Loan.count(),
      LoanApplication.count({ where: { status: ['submitted', 'under_review'] } }),
      Loan.count({ where: { status: 'active' } }),
      Loan.sum('principalAmount', { where: { status: 'active' } })
    ]);

    res.json({
      totalUsers,
      totalApplications,
      totalLoans,
      pendingApplications,
      activeLoans,
      totalLoanAmount: totalLoanAmount || 0
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      message: 'Error fetching dashboard statistics'
    });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (search) {
      whereClause[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (status) {
      whereClause.isActive = status === 'active';
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ['password', 'ssn'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      users,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      message: 'Error fetching users'
    });
  }
});

// Get user details
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'ssn'] },
      include: [
        {
          model: LoanApplication,
          as: 'applications'
        },
        {
          model: Loan,
          as: 'loans'
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({
      message: 'Error fetching user details'
    });
  }
});

// Get all loan applications
router.get('/applications', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, loanType } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (status) {
      whereClause.status = status;
    }

    if (loanType) {
      whereClause.loanType = loanType;
    }

    const { count, rows: applications } = await LoanApplication.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['submittedAt', 'DESC']]
    });

    res.json({
      applications,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    res.status(500).json({
      message: 'Error fetching loan applications'
    });
  }
});

// Review loan application
router.put('/applications/:id/review', 
  auditLog('REVIEW', 'LoanApplication'),
  async (req, res) => {
    try {
      const { status, approvedAmount, interestRate, termMonths, denialReason, notes } = req.body;

      const application = await LoanApplication.findByPk(req.params.id);
      
      if (!application) {
        return res.status(404).json({
          message: 'Loan application not found'
        });
      }

      const updateData = {
        status,
        reviewedAt: new Date(),
        reviewedBy: req.user.id,
        notes
      };

      if (status === 'approved') {
        updateData.approvedAmount = approvedAmount;
        updateData.interestRate = interestRate;
        updateData.termMonths = termMonths;
        
        // Calculate monthly payment
        const monthlyRate = interestRate / 100 / 12;
        const monthlyPayment = approvedAmount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                              (Math.pow(1 + monthlyRate, termMonths) - 1);
        updateData.monthlyPayment = monthlyPayment;
        
        // Calculate competitive tiered processing fee based on loan amount
        const tieredFeePercentage = ProcessingFee.calculateTieredFeePercentage(approvedAmount);
        
        // Check if this is a first-time borrower for promotional pricing
        const previousLoans = await LoanApplication.count({
          where: { 
            userId: application.userId,
            status: 'disbursed'
          }
        });
        const isFirstTimeBorrower = previousLoans === 0;
        
        // Apply promotional pricing for first-time borrowers
        const finalFeePercentage = isFirstTimeBorrower 
          ? ProcessingFee.calculatePromotionalFee(true, approvedAmount)
          : tieredFeePercentage;
        
        // Create processing fee with automatic calculation
        await ProcessingFee.create({
          applicationId: application.id,
          userId: application.userId,
          loanAmount: approvedAmount,
          feePercentage: finalFeePercentage,  // Tiered/promotional percentage
          // feeAmount is automatically calculated: approvedAmount * feePercentage / 100
          status: 'pending',
          // dueDate and expiresAt are auto-set by database hooks
          currency: 'USD',
          description: isFirstTimeBorrower 
            ? `🎉 First-time borrower promotional fee (${finalFeePercentage}%) for loan application #${application.id}`
            : `Tiered processing fee (${finalFeePercentage}%) for loan application #${application.id}`,
          metadata: {
            approvedBy: req.user.id,
            approvedAt: new Date(),
            loanTerm: termMonths,
            interestRate: interestRate,
            pricingTier: isFirstTimeBorrower ? 'promotional' : 'tiered',
            isFirstTimeBorrower: isFirstTimeBorrower,
            feeCalculationMethod: 'automatic_tiered'
          }
        });
      } else if (status === 'denied') {
        updateData.denialReason = denialReason;
      }

      await application.update(updateData);

      // Get user information for email notification
      const user = await User.findByPk(application.userId);

      // Send email notification to customer based on status
      if (status === 'approved') {
        try {
          const processingFee = await ProcessingFee.findOne({
            where: { applicationId: application.id }
          });

          await emailService.sendEmail(
            user.email,
            '🎉 Congratulations! Your Loan Has Been Approved - AmeriLend',
            `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #1a365d 0%, #2d5a8f 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                  <h1 style="margin: 0; font-size: 28px;">🎉 Congratulations!</h1>
                  <p style="margin: 10px 0 0 0; font-size: 18px;">Your Loan Has Been Approved</p>
                </div>
                
                <div style="padding: 30px; background-color: #f9f9f9;">
                  <p style="font-size: 16px;">Dear ${user.firstName},</p>
                  
                  <p style="font-size: 16px; line-height: 1.6;">
                    Great news! Your loan application has been <strong>approved</strong>. We're excited to help you reach your financial goals.
                  </p>
                  
                  <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4CAF50;">
                    <h3 style="margin-top: 0; color: #1a365d;">Approved Loan Details:</h3>
                    <p><strong>Application ID:</strong> ${application.id}</p>
                    <p><strong>Approved Amount:</strong> <span style="color: #4CAF50; font-size: 20px; font-weight: bold;">$${approvedAmount.toLocaleString()}</span></p>
                    <p><strong>Interest Rate:</strong> ${interestRate}% APR</p>
                    <p><strong>Loan Term:</strong> ${termMonths} months</p>
                    <p><strong>Monthly Payment:</strong> $${updateData.monthlyPayment.toFixed(2)}</p>
                  </div>
                  
                  <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
                    <h3 style="margin-top: 0; color: #856404;">📋 Next Steps - Processing Fee Required</h3>
                    <p style="margin: 10px 0;"><strong>Processing Fee:</strong> ${processingFee ? `$${(processingFee.loanAmount * processingFee.feePercentage / 100).toFixed(2)} (${processingFee.feePercentage}%)` : 'TBD'}</p>
                    ${finalFeePercentage === 1 ? '<p style="color: #4CAF50; font-weight: bold;">🎉 First-time borrower discount applied! (1%)</p>' : ''}
                    <p style="margin: 10px 0;"><strong>Due Date:</strong> ${processingFee ? new Date(processingFee.dueDate).toLocaleDateString() : '7 days'}</p>
                    
                    <ol style="line-height: 1.8; margin: 15px 0;">
                      <li>Pay the processing fee to proceed with funding</li>
                      <li>Funds will be disbursed within 24-48 hours after payment</li>
                      <li>You'll receive confirmation once funds are sent</li>
                    </ol>
                    
                    <a href="${process.env.FRONTEND_URL}/processing-fees" 
                       style="display: inline-block; background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 10px; font-weight: bold;">
                      Pay Processing Fee Now
                    </a>
                  </div>
                  
                  <div style="background-color: #e3f2fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #1565c0;">
                      <strong>💡 Note:</strong> Your loan will be funded only after the processing fee is paid. 
                      Please complete payment within ${processingFee ? Math.ceil((new Date(processingFee.dueDate) - new Date()) / (1000 * 60 * 60 * 24)) : '7'} days.
                    </p>
                  </div>
                  
                  <p style="margin-top: 30px;">
                    Questions? Contact us at <a href="mailto:support@amerilend.com">support@amerilend.com</a> or call (555) 123-4567.
                  </p>
                  
                  <p style="margin-top: 20px;">
                    Best regards,<br>
                    <strong>The AmeriLend Team</strong>
                  </p>
                </div>
                
                <div style="background-color: #f5f5f5; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 8px 8px;">
                  <p>AmeriLend | Equal Housing Lender | Member FDIC</p>
                  <p>This is an automated message. Please do not reply to this email.</p>
                </div>
              </div>
            `
          );
        } catch (emailError) {
          console.error('Error sending approval email:', emailError);
        }
      } else if (status === 'denied') {
        try {
          await emailService.sendEmail(
            user.email,
            'Loan Application Update - AmeriLend',
            `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #5d1a1a 0%, #8f2d2d 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                  <h1 style="margin: 0; font-size: 24px;">Loan Application Update</h1>
                </div>
                
                <div style="padding: 30px; background-color: #f9f9f9;">
                  <p style="font-size: 16px;">Dear ${user.firstName},</p>
                  
                  <p style="font-size: 16px; line-height: 1.6;">
                    Thank you for your interest in AmeriLend. After careful review, we regret to inform you that we are unable to approve your loan application at this time.
                  </p>
                  
                  <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc3545;">
                    <h3 style="margin-top: 0; color: #1a365d;">Application Details:</h3>
                    <p><strong>Application ID:</strong> ${application.id}</p>
                    <p><strong>Requested Amount:</strong> $${application.requestedAmount.toLocaleString()}</p>
                    <p><strong>Status:</strong> <span style="color: #dc3545;">Not Approved</span></p>
                    ${denialReason ? `<p><strong>Reason:</strong> ${denialReason}</p>` : ''}
                  </div>
                  
                  <div style="background-color: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin-top: 0; color: #1a365d;">💡 What You Can Do:</h3>
                    <ul style="line-height: 1.8;">
                      <li>Review and improve your credit score</li>
                      <li>Reduce existing debt obligations</li>
                      <li>Increase your income or add a co-borrower</li>
                      <li>Reapply after 90 days with improved financial standing</li>
                    </ul>
                  </div>
                  
                  <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #856404;">
                      <strong>📞 Need Help?</strong> Our team is here to discuss your options and provide guidance. 
                      Contact us at <a href="mailto:support@amerilend.com">support@amerilend.com</a>
                    </p>
                  </div>
                  
                  <p style="margin-top: 30px;">
                    We appreciate your interest in AmeriLend and wish you the best in your financial journey.
                  </p>
                  
                  <p style="margin-top: 20px;">
                    Best regards,<br>
                    <strong>The AmeriLend Team</strong>
                  </p>
                </div>
                
                <div style="background-color: #f5f5f5; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 8px 8px;">
                  <p>AmeriLend | Equal Housing Lender | Member FDIC</p>
                  <p>This is an automated message. Please do not reply to this email.</p>
                </div>
              </div>
            `
          );
        } catch (emailError) {
          console.error('Error sending denial email:', emailError);
        }
      }

      res.json({
        message: `Loan application ${status} successfully. Customer has been notified via email.`,
        application,
        emailSent: true
      });
    } catch (error) {
      console.error('Error reviewing loan application:', error);
      res.status(500).json({
        message: 'Error reviewing loan application'
      });
    }
  }
);

// Fund approved loan
router.post('/applications/:id/fund', 
  auditLog('FUND', 'Loan'),
  async (req, res) => {
    try {
      const application = await LoanApplication.findByPk(req.params.id, {
        include: [{
          model: ProcessingFee,
          as: 'processingFee'
        }]
      });
      
      if (!application || application.status !== 'approved') {
        return res.status(400).json({
          message: 'Loan application must be approved before funding'
        });
      }

      // Check if processing fee has been paid
      if (!application.processingFee || application.processingFee.status !== 'paid') {
        return res.status(400).json({
          message: 'Processing fee must be paid before loan funding. Please ensure the 20% processing fee is completed.',
          processingFee: application.processingFee
        });
      }

      // Create loan record
      const startDate = new Date();
      const maturityDate = new Date();
      maturityDate.setMonth(maturityDate.getMonth() + application.termMonths);

      const nextPaymentDate = new Date();
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      const loan = await Loan.create({
        userId: application.userId,
        applicationId: application.id,
        principalAmount: application.approvedAmount,
        interestRate: application.interestRate,
        termMonths: application.termMonths,
        monthlyPayment: application.monthlyPayment,
        startDate,
        maturityDate,
        nextPaymentDate,
        currentBalance: application.approvedAmount,
        paymentsRemaining: application.termMonths
      });

      // Update application status
      await application.update({ status: 'funded' });

      res.json({
        message: 'Loan funded successfully',
        loan
      });
    } catch (error) {
      console.error('Error funding loan:', error);
      res.status(500).json({
        message: 'Error funding loan'
      });
    }
  }
);

// Get all loans
router.get('/loans', async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (status) {
      whereClause.status = status;
    }

    const { count, rows: loans } = await Loan.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        },
        {
          model: LoanApplication,
          as: 'application'
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      loans,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching loans:', error);
    res.status(500).json({
      message: 'Error fetching loans'
    });
  }
});

// Verify document
router.put('/documents/:id/verify', 
  auditLog('VERIFY', 'Document'),
  async (req, res) => {
    try {
      const { status, rejectionReason } = req.body;

      const document = await Document.findByPk(req.params.id);
      
      if (!document) {
        return res.status(404).json({
          message: 'Document not found'
        });
      }

      const updateData = {
        status,
        verifiedBy: req.user.id,
        verifiedAt: new Date()
      };

      if (status === 'verified') {
        updateData.isVerified = true;
      } else if (status === 'rejected') {
        updateData.rejectionReason = rejectionReason;
      }

      await document.update(updateData);

      res.json({
        message: 'Document verification updated successfully',
        document
      });
    } catch (error) {
      console.error('Error verifying document:', error);
      res.status(500).json({
        message: 'Error verifying document'
      });
    }
  }
);

// Get audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const { page = 1, limit = 50, userId, action, resourceType } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (userId) {
      whereClause.userId = userId;
    }

    if (action) {
      whereClause.action = action;
    }

    if (resourceType) {
      whereClause.resourceType = resourceType;
    }

    const { count, rows: auditLogs } = await AuditLog.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      auditLogs,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({
      message: 'Error fetching audit logs'
    });
  }
});

// Get all documents with user information
router.get('/documents', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { status, type } = req.query;
    
    // Build where clause for filtering
    const whereClause = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    }
    if (type) {
      whereClause.documentType = type;
    }

    const documents = await Document.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['uploadedAt', 'DESC']]
    });

    res.json({
      documents: documents.map(doc => ({
        id: doc.id,
        userId: doc.userId,
        documentType: doc.documentType,
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        filePath: doc.filePath,
        uploadedAt: doc.uploadedAt,
        status: doc.status,
        verificationNotes: doc.verificationNotes,
        verifiedAt: doc.verifiedAt,
        verifiedBy: doc.verifiedBy,
        user: doc.user ? {
          id: doc.user.id,
          firstName: doc.user.firstName,
          lastName: doc.user.lastName,
          email: doc.user.email
        } : null
      }))
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({
      message: 'Error fetching documents'
    });
  }
});

// Review document (approve/reject) with email notification
router.post('/documents/:id/review', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { action, comments } = req.body; // action: 'approve' or 'reject'

    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        message: 'Invalid action. Must be "approve" or "reject"'
      });
    }

    const document = await Document.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    if (!document) {
      return res.status(404).json({
        message: 'Document not found'
      });
    }

    // Update document status
    const status = action === 'approve' ? 'approved' : 'rejected';
    await document.update({
      status,
      verificationNotes: comments || '',
      verifiedAt: new Date(),
      verifiedBy: req.user.id
    });

    // Send email notification
    if (document.user && document.user.email) {
      try {
        const emailService = require('../services/emailService');
        await emailService.sendDocumentVerificationEmail(
          document.user.email,
          `${document.user.firstName} ${document.user.lastName}`,
          document.documentType,
          status,
          comments || ''
        );
        console.log(`Document verification email sent to ${document.user.email}`);
      } catch (emailError) {
        console.error('Error sending document verification email:', emailError);
        // Don't fail the request if email fails
      }
    }

    // Create audit log
    await AuditLog.create({
      userId: req.user.id,
      action: `document_${action}`,
      entityType: 'document',
      entityId: document.id,
      changes: {
        documentType: document.documentType,
        fileName: document.fileName,
        status,
        comments
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      message: `Document ${action}d successfully`,
      document: {
        id: document.id,
        status: document.status,
        verificationNotes: document.verificationNotes,
        verifiedAt: document.verifiedAt,
        verifiedBy: document.verifiedBy
      }
    });
  } catch (error) {
    console.error('Error reviewing document:', error);
    res.status(500).json({
      message: 'Error reviewing document'
    });
  }
});

// Download document
router.get('/documents/:id/download', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const document = await Document.findByPk(id);

    if (!document) {
      return res.status(404).json({
        message: 'Document not found'
      });
    }

    const fs = require('fs');
    const path = require('path');
    
    // Define allowed upload directory
    const uploadDir = path.resolve(path.join(__dirname, '../../uploads'));
    
    // Construct the full file path
    const filePath = path.resolve(path.join(__dirname, '..', '..', document.filePath));

    // SECURITY: Validate that the resolved path is within the uploads directory
    if (!filePath.startsWith(uploadDir)) {
      console.error(`❌ SECURITY: Path traversal attempt detected. Path: ${filePath}`);
      return res.status(403).json({
        message: 'Access denied - invalid file path'
      });
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: 'File not found on server'
      });
    }

    // Create audit log for download
    await AuditLog.create({
      userId: req.user.id,
      action: 'document_download',
      entityType: 'document',
      entityId: document.id,
      changes: {
        documentType: document.documentType,
        fileName: document.fileName
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    // Set headers for file download
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${document.fileName}"`);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Error downloading document:', error);
    res.status(500).json({
      message: 'Error downloading document'
    });
  }
});

module.exports = router;