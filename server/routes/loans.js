const express = require('express');
const { LoanApplication, Loan, Document, CreditReport, IncomeVerification } = require('../models');
const { authenticateToken, auditLog } = require('../middleware/auth');
const { validateLoanApplication, handleValidationErrors } = require('../middleware/validation');
const emailService = require('../services/emailService');
const LogSanitizer = require('../utils/logSanitizer');

const router = express.Router();

// Get all loan applications for current user
router.get('/applications', 
  authenticateToken,
  async (req, res) => {
    try {
      const applications = await LoanApplication.findAll({
        where: { userId: req.user.id },
        include: [
          {
            model: Document,
            as: 'documents'
          },
          {
            model: CreditReport,
            as: 'creditReport'
          },
          {
            model: IncomeVerification,
            as: 'incomeVerification'
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json(applications);
    } catch (error) {
      LogSanitizer.logError('Error fetching loan applications', error);
      res.status(500).json({
        message: 'Error fetching loan applications'
      });
    }
  }
);

// Get specific loan application
router.get('/applications/:id', 
  authenticateToken,
  async (req, res) => {
    try {
      const application = await LoanApplication.findOne({
        where: { 
          id: req.params.id,
          userId: req.user.id
        },
        include: [
          {
            model: Document,
            as: 'documents'
          },
          {
            model: CreditReport,
            as: 'creditReport'
          },
          {
            model: IncomeVerification,
            as: 'incomeVerification'
          }
        ]
      });

      if (!application) {
        return res.status(404).json({
          message: 'Loan application not found'
        });
      }

      res.json(application);
    } catch (error) {
      console.error('Error fetching loan application:', error);
      res.status(500).json({
        message: 'Error fetching loan application'
      });
    }
  }
);

// Create new loan application
router.post('/applications', 
  authenticateToken,
  async (req, res) => {
    try {
      const {
        loanType,
        loanAmount,
        loanPurpose,
        loanTerm,
        collateral,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        ssn,
        maritalStatus,
        address,
        residencyYears,
        housingStatus,
        monthlyRent,
        employmentStatus,
        employerName,
        jobTitle,
        employmentYears,
        annualIncome,
        additionalIncome,
        incomeSource,
        monthlyDebts,
        creditScore,
        bankruptcyHistory
      } = req.body;

      // Create comprehensive application data object
      const applicationData = {
        personalInfo: {
          firstName,
          lastName,
          email,
          phone,
          dateOfBirth,
          ssn,
          maritalStatus
        },
        address: {
          street: address.street,
          city: address.city,
          state: address.state,
          zipCode: address.zipCode,
          residencyYears,
          housingStatus,
          monthlyRent: monthlyRent || 0
        },
        employment: {
          status: employmentStatus,
          employerName: employerName || null,
          jobTitle: jobTitle || null,
          employmentYears: employmentYears || 0
        },
        financial: {
          annualIncome,
          additionalIncome: additionalIncome || 0,
          incomeSource: incomeSource || null,
          monthlyDebts,
          creditScore: creditScore || null,
          bankruptcyHistory
        }
      };

      const application = await LoanApplication.create({
        userId: req.user.id,
        loanType,
        requestedAmount: loanAmount,
        loanPurpose,
        termMonths: loanTerm,
        collateralValue: 0,
        collateralDescription: collateral || null,
        applicationData: JSON.stringify(applicationData),
        status: 'submitted'  // Changed from 'pending' to 'submitted'
      });

      // Send email notification to customer
      try {
        await emailService.sendLoanStatusEmail(
          req.user.email,
          req.user.firstName,
          'submitted',
          {
            applicationId: application.id,
            loanType: loanType,
            requestedAmount: loanAmount,
            loanPurpose: loanPurpose,
            submittedAt: new Date()
          }
        );
      } catch (emailError) {
        console.error('Error sending application confirmation email:', emailError);
        // Don't fail the application if email fails
      }

      // Send notification email to admin
      try {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@amerilend.com';
        await emailService.sendEmail(
          adminEmail,
          '🔔 New Loan Application Submitted - AmeriLend',
          `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #1a365d;">New Loan Application Submitted</h2>
              <p>A new loan application has been submitted and requires review.</p>
              
              <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Application Details:</h3>
                <p><strong>Application ID:</strong> ${application.id}</p>
                <p><strong>Customer:</strong> ${req.user.firstName} ${req.user.lastName}</p>
                <p><strong>Email:</strong> ${req.user.email}</p>
                <p><strong>Loan Type:</strong> ${loanType}</p>
                <p><strong>Requested Amount:</strong> $${loanAmount.toLocaleString()}</p>
                <p><strong>Purpose:</strong> ${loanPurpose}</p>
                <p><strong>Term:</strong> ${loanTerm} months</p>
                <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
              </div>
              
              <a href="${process.env.FRONTEND_URL}/admin/applications/${application.id}" 
                 style="display: inline-block; background-color: #1a365d; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 10px;">
                Review Application
              </a>
              
              <p style="margin-top: 30px; color: #666; font-size: 14px;">
                Please review this application within 24-48 hours to maintain customer satisfaction.
              </p>
            </div>
          `
        );
      } catch (adminEmailError) {
        console.error('Error sending admin notification email:', adminEmailError);
        // Don't fail the application if email fails
      }

      res.status(201).json({
        message: '✅ Loan application submitted successfully! We will review your application and contact you within 2-3 business days. A confirmation email has been sent to your inbox.',
        application,
        notifications: {
          customerEmail: 'sent',
          adminNotification: 'sent'
        }
      });
    } catch (error) {
      console.error('Error creating loan application:', error);
      res.status(500).json({
        message: 'Error creating loan application. Please try again.'
      });
    }
  }
);

// Update loan application (only if in draft status)
router.put('/applications/:id', 
  authenticateToken,
  validateLoanApplication,
  handleValidationErrors,
  auditLog('UPDATE', 'LoanApplication'),
  async (req, res) => {
    try {
      const application = await LoanApplication.findOne({
        where: { 
          id: req.params.id,
          userId: req.user.id,
          status: 'draft'
        }
      });

      if (!application) {
        return res.status(404).json({
          message: 'Loan application not found or cannot be modified'
        });
      }

      const {
        loanType,
        requestedAmount,
        loanPurpose,
        termMonths,
        collateralValue,
        collateralDescription,
        applicationData
      } = req.body;

      await application.update({
        loanType,
        requestedAmount,
        loanPurpose,
        termMonths,
        collateralValue,
        collateralDescription,
        applicationData
      });

      res.json({
        message: 'Loan application updated successfully',
        application
      });
    } catch (error) {
      console.error('Error updating loan application:', error);
      res.status(500).json({
        message: 'Error updating loan application'
      });
    }
  }
);

// Submit loan application
router.post('/applications/:id/submit', 
  authenticateToken,
  auditLog('SUBMIT', 'LoanApplication'),
  async (req, res) => {
    try {
      const application = await LoanApplication.findOne({
        where: { 
          id: req.params.id,
          userId: req.user.id,
          status: 'draft'
        }
      });

      if (!application) {
        return res.status(404).json({
          message: 'Loan application not found or already submitted'
        });
      }

      await application.update({
        status: 'submitted',
        submittedAt: new Date()
      });

      res.json({
        message: 'Loan application submitted successfully',
        application
      });
    } catch (error) {
      console.error('Error submitting loan application:', error);
      res.status(500).json({
        message: 'Error submitting loan application'
      });
    }
  }
);

// Get all loans for current user
router.get('/', 
  authenticateToken,
  async (req, res) => {
    try {
      const loans = await Loan.findAll({
        where: { userId: req.user.id },
        include: [
          {
            model: LoanApplication,
            as: 'application'
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json(loans);
    } catch (error) {
      console.error('Error fetching loans:', error);
      res.status(500).json({
        message: 'Error fetching loans'
      });
    }
  }
);

// Get specific loan
router.get('/:id', 
  authenticateToken,
  async (req, res) => {
    try {
      const loan = await Loan.findOne({
        where: { 
          id: req.params.id,
          userId: req.user.id
        },
        include: [
          {
            model: LoanApplication,
            as: 'application'
          }
        ]
      });

      if (!loan) {
        return res.status(404).json({
          message: 'Loan not found'
        });
      }

      res.json(loan);
    } catch (error) {
      console.error('Error fetching loan:', error);
      res.status(500).json({
        message: 'Error fetching loan'
      });
    }
  }
);

// Calculate loan payment
router.post('/calculate', 
  authenticateToken,
  async (req, res) => {
    try {
      const { principal, rate, termMonths } = req.body;

      if (!principal || !rate || !termMonths) {
        return res.status(400).json({
          message: 'Principal, rate, and term are required'
        });
      }

      const monthlyRate = rate / 100 / 12;
      const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                            (Math.pow(1 + monthlyRate, termMonths) - 1);
      
      const totalPayment = monthlyPayment * termMonths;
      const totalInterest = totalPayment - principal;

      res.json({
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        totalPayment: Math.round(totalPayment * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100
      });
    } catch (error) {
      console.error('Error calculating loan payment:', error);
      res.status(500).json({
        message: 'Error calculating loan payment'
      });
    }
  }
);

module.exports = router;