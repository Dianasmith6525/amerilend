/**
 * AmeriLend Platform - Twilio SMS API Routes
 * RESTful endpoints for SMS functionality
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const TwilioSMSService = require('../services/twilio-sms');
const auth = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();
const smsService = new TwilioSMSService();

// Rate limiting for SMS endpoints
const smsRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Maximum 5 SMS requests per window per user
    message: {
        error: 'Too many SMS requests. Please try again later.',
        retryAfter: 15 * 60 // 15 minutes
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Admin rate limiting (more permissive)
const adminSmsRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // Maximum 50 SMS requests per window for admins
    message: {
        error: 'Admin SMS rate limit exceeded. Please try again later.',
        retryAfter: 15 * 60
    }
});

/**
 * @route   POST /api/sms/send
 * @desc    Send SMS notification
 * @access  Private
 */
router.post('/send', [
    auth,
    smsRateLimit,
    body('phoneNumber')
        .isMobilePhone()
        .withMessage('Invalid phone number format'),
    body('template')
        .isIn(['welcome', 'loanSubmitted', 'loanApproved', 'loanRejected', 'paymentDue', 'paymentReceived', 'documentRequired', 'documentApproved', 'passwordReset', 'mfaCode'])
        .withMessage('Invalid template type'),
    body('templateData')
        .optional()
        .isObject()
        .withMessage('Template data must be an object')
], async (req, res) => {
        try {
            // Check validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }
            
            const { phoneNumber, template, templateData = {}, options = {} } = req.body;
            const userId = req.user.id;
            
            // Security check: Users can only send SMS to their own verified phone number
            // unless they are admin
            if (req.user.role !== 'admin') {
                const userPhone = req.user.phoneNumber;
                if (phoneNumber !== userPhone) {
                    return res.status(403).json({
                        success: false,
                        error: 'Can only send SMS to your verified phone number'
                    });
                }
            }
            
            // Send SMS
            const result = await smsService.sendSMS(phoneNumber, template, templateData, {
                ...options,
                userId: userId,
                trackDelivery: true
            });
            
            // Log SMS activity
            console.log(`📱 SMS sent by user ${userId}: ${result.success ? 'Success' : 'Failed'}`);
            
            res.json(result);
            
        } catch (error) {
            console.error('📱 SMS send error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to send SMS'
            });
        }
    }
);

/**
 * @route   POST /api/sms/send-bulk
 * @desc    Send bulk SMS notifications (Admin only)
 * @access  Private (Admin)
 */
router.post('/send-bulk', [
    auth,
    adminSmsRateLimit,
    body('recipients')
        .isArray({ min: 1, max: 100 })
        .withMessage('Recipients must be an array with 1-100 items'),
    body('recipients.*.phoneNumber')
        .isMobilePhone()
        .withMessage('Each recipient must have a valid phone number'),
    body('template')
        .isIn(['welcome', 'loanSubmitted', 'loanApproved', 'loanRejected', 'paymentDue', 'paymentReceived', 'documentRequired', 'documentApproved', 'maintenanceAlert', 'promotionalOffer'])
        .withMessage('Invalid template type'),
    body('templateData')
        .optional()
        .isObject()
        .withMessage('Template data must be an object')
], async (req, res) => {
        try {
            // Admin authorization check
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    error: 'Admin access required for bulk SMS'
                });
            }
            
            // Check validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }
            
            const { recipients, template, templateData = {}, options = {} } = req.body;
            const userId = req.user.id;
            
            // Send bulk SMS
            const result = await smsService.sendBulkSMS(recipients, template, templateData, {
                ...options,
                userId: userId,
                trackDelivery: true,
                batchSize: 10,
                delayMs: 1000
            });
            
            // Log bulk SMS activity
            console.log(`📱 Bulk SMS sent by admin ${userId}: ${result.totalSent} sent, ${result.totalFailed} failed`);
            
            res.json({
                success: true,
                totalSent: result.totalSent,
                totalFailed: result.totalFailed,
                details: result.results
            });
            
        } catch (error) {
            console.error('📱 Bulk SMS error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to send bulk SMS'
            });
        }
    }
);

/**
 * @route   POST /api/sms/verify-phone
 * @desc    Send phone verification code
 * @access  Private
 */
router.post('/verify-phone', [
    auth,
    smsRateLimit,
    body('phoneNumber')
        .isMobilePhone()
        .withMessage('Invalid phone number format')
], async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }
            
            const { phoneNumber } = req.body;
            const userId = req.user.id;
            
            // Generate verification code
            const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
            
            // Store verification code in session/cache (expires in 10 minutes)
            req.session.phoneVerification = {
                code: verificationCode,
                phoneNumber: phoneNumber,
                userId: userId,
                expires: Date.now() + 10 * 60 * 1000 // 10 minutes
            };
            
            // Send verification SMS
            const result = await smsService.sendSMS(phoneNumber, 'mfaCode', {
                code: verificationCode
            }, {
                priority: 'high',
                trackDelivery: true
            });
            
            console.log(`📱 Phone verification code sent to ${phoneNumber} for user ${userId}`);
            
            res.json({
                success: result.success,
                message: result.success 
                    ? 'Verification code sent successfully'
                    : 'Failed to send verification code',
                codeLength: 6,
                expiresIn: 600 // 10 minutes
            });
            
        } catch (error) {
            console.error('📱 Phone verification error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to send verification code'
            });
        }
    }
);

/**
 * @route   POST /api/sms/confirm-phone
 * @desc    Confirm phone verification code
 * @access  Private
 */
router.post('/confirm-phone', [
    auth,
    body('code')
        .isLength({ min: 6, max: 6 })
        .isNumeric()
        .withMessage('Verification code must be 6 digits')
], async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }
            
            const { code } = req.body;
            const userId = req.user.id;
            
            // Check verification code from session
            const verification = req.session.phoneVerification;
            
            if (!verification) {
                return res.status(400).json({
                    success: false,
                    error: 'No verification code found. Please request a new code.'
                });
            }
            
            if (verification.userId !== userId) {
                return res.status(403).json({
                    success: false,
                    error: 'Invalid verification session'
                });
            }
            
            if (Date.now() > verification.expires) {
                delete req.session.phoneVerification;
                return res.status(400).json({
                    success: false,
                    error: 'Verification code has expired. Please request a new code.'
                });
            }
            
            if (verification.code !== code) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid verification code'
                });
            }
            
            // Update user's verified phone number in database
            // await User.update({ phoneNumber: verification.phoneNumber, phoneVerified: true }, { where: { id: userId } });
            
            // Clear verification from session
            delete req.session.phoneVerification;
            
            console.log(`📱 Phone ${verification.phoneNumber} verified for user ${userId}`);
            
            res.json({
                success: true,
                message: 'Phone number verified successfully',
                phoneNumber: verification.phoneNumber
            });
            
        } catch (error) {
            console.error('📱 Phone confirmation error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to confirm phone verification'
            });
        }
    }
);

/**
 * @route   POST /api/sms/delivery-status
 * @desc    Webhook endpoint for Twilio delivery status
 * @access  Public (Webhook)
 */
router.post('/delivery-status', async (req, res) => {
    try {
        // Handle delivery status webhook
        await smsService.handleDeliveryStatus(req, res);
        
    } catch (error) {
        console.error('📱 Delivery status webhook error:', error.message);
        res.status(500).send('Internal Server Error');
    }
});

/**
 * @route   GET /api/sms/analytics
 * @desc    Get SMS analytics and statistics (Admin only)
 * @access  Private (Admin)
 */
router.get('/analytics', auth, async (req, res) => {
        try {
            // Admin authorization check
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    error: 'Admin access required'
                });
            }
            
            const { startDate, endDate } = req.query;
            
            // Default to last 30 days if dates not provided
            const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            const end = endDate ? new Date(endDate) : new Date();
            
            // Get analytics from Twilio
            const analytics = await smsService.getAnalytics(start, end);
            
            res.json({
                success: true,
                analytics: analytics,
                period: {
                    startDate: start.toISOString(),
                    endDate: end.toISOString()
                }
            });
            
        } catch (error) {
            console.error('📱 SMS analytics error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve SMS analytics'
            });
        }
    }
);

/**
 * @route   GET /api/sms/history/:phoneNumber
 * @desc    Get SMS history for a phone number (Admin only)
 * @access  Private (Admin)
 */
router.get('/history/:phoneNumber', auth, async (req, res) => {
        try {
            // Admin authorization check
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    error: 'Admin access required'
                });
            }
            
            const { phoneNumber } = req.params;
            const { limit = 50 } = req.query;
            
            // Get message history
            const history = smsService.getMessageHistory(phoneNumber);
            
            // Limit results
            const limitedHistory = history.slice(-limit);
            
            res.json({
                success: true,
                phoneNumber: phoneNumber,
                messageCount: limitedHistory.length,
                messages: limitedHistory
            });
            
        } catch (error) {
            console.error('📱 SMS history error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve SMS history'
            });
        }
    }
);

/**
 * @route   GET /api/sms/rate-limit-status
 * @desc    Get rate limit status for current user
 * @access  Private
 */
router.get('/rate-limit-status', auth, async (req, res) => {
        try {
            const phoneNumber = req.user.phoneNumber;
            
            if (!phoneNumber) {
                return res.status(400).json({
                    success: false,
                    error: 'No phone number associated with account'
                });
            }
            
            const rateLimitStatus = smsService.getRateLimitStatus(phoneNumber);
            
            res.json({
                success: true,
                phoneNumber: phoneNumber,
                rateLimit: rateLimitStatus
            });
            
        } catch (error) {
            console.error('📱 Rate limit status error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to get rate limit status'
            });
        }
    }
);

/**
 * @route   GET /api/sms/templates
 * @desc    Get available SMS templates
 * @access  Private
 */
router.get('/templates', auth, async (req, res) => {
        try {
            const templates = {
                user: [
                    'welcome',
                    'loanSubmitted',
                    'loanApproved',
                    'loanRejected',
                    'paymentDue',
                    'paymentReceived',
                    'documentRequired',
                    'documentApproved',
                    'passwordReset',
                    'mfaCode'
                ],
                admin: [
                    'welcome',
                    'loanSubmitted',
                    'loanApproved',
                    'loanRejected',
                    'paymentDue',
                    'paymentReceived',
                    'documentRequired',
                    'documentApproved',
                    'accountLocked',
                    'passwordReset',
                    'mfaCode',
                    'latePayment',
                    'maintenanceAlert',
                    'promotionalOffer'
                ]
            };
            
            const userRole = req.user.role || 'user';
            const availableTemplates = templates[userRole] || templates.user;
            
            res.json({
                success: true,
                templates: availableTemplates,
                userRole: userRole
            });
            
        } catch (error) {
            console.error('📱 Templates error:', error.message);
            res.status(500).json({
                success: false,
                error: 'Failed to get templates'
            });
        }
    }
);

// Cleanup old rate limit data every hour
setInterval(() => {
    smsService.cleanupRateLimitData();
}, 60 * 60 * 1000);

module.exports = router;