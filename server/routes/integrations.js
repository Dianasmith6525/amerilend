const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Import services
const docusignService = require('../services/docusignService');
const twilioService = require('../services/twilioService');
const googleMapsService = require('../services/googleMapsService');

// DocuSign Routes
router.post('/docusign/create-envelope', authenticateToken, async (req, res) => {
    try {
        const { loanData, signerInfo } = req.body;
        
        if (!loanData || !signerInfo) {
            return res.status(400).json({ error: 'Loan data and signer info required' });
        }

        const result = await docusignService.createLoanAgreementEnvelope(loanData, signerInfo);
        
        // Send SMS notification about document signing
        if (result.success && result.signingUrl) {
            await twilioService.sendDocumentSigningNotification(loanData, result.signingUrl);
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/docusign/envelope/:envelopeId/status', authenticateToken, async (req, res) => {
    try {
        const { envelopeId } = req.params;
        const status = await docusignService.getEnvelopeStatus(envelopeId);
        res.json(status);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/docusign/envelope/:envelopeId/download', authenticateToken, async (req, res) => {
    try {
        const { envelopeId } = req.params;
        const document = await docusignService.downloadSignedDocument(envelopeId);
        
        if (document.success) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${document.filename}"`);
            res.send(document.document);
        } else {
            res.status(500).json({ error: document.error });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/docusign/callback', async (req, res) => {
    try {
        // Handle DocuSign webhook callbacks
        const { event, envelopeId, status } = req.body;
        
        console.log(`📄 DocuSign webhook: ${event} for envelope ${envelopeId}`);
        
        if (event === 'envelope-completed') {
            // Loan agreement signed - trigger next steps
            // This would integrate with your loan processing workflow
            console.log(`✅ Loan agreement ${envelopeId} completed`);
        }
        
        res.status(200).json({ received: true });
    } catch (error) {
        console.error('DocuSign callback error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Twilio SMS Routes
router.post('/twilio/send-sms', authenticateToken, async (req, res) => {
    try {
        const { to, templateName, variables } = req.body;
        
        if (!to || !templateName) {
            return res.status(400).json({ error: 'Phone number and template name required' });
        }

        const result = await twilioService.sendSMS(to, templateName, variables);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/twilio/send-bulk-sms', authenticateToken, async (req, res) => {
    try {
        const { recipients, templateName, commonVariables } = req.body;
        
        if (!recipients || !Array.isArray(recipients) || !templateName) {
            return res.status(400).json({ error: 'Recipients array and template name required' });
        }

        const result = await twilioService.sendBulkSMS(recipients, templateName, commonVariables);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/twilio/application-status', authenticateToken, async (req, res) => {
    try {
        const { applicationData, status } = req.body;
        
        const result = await twilioService.sendApplicationStatusSMS(applicationData, status);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/twilio/payment-reminder', authenticateToken, async (req, res) => {
    try {
        const { loanData, daysUntilDue } = req.body;
        
        const result = await twilioService.sendPaymentReminder(loanData, daysUntilDue);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/twilio/security-alert', authenticateToken, async (req, res) => {
    try {
        const { userData, alertType, details } = req.body;
        
        const result = await twilioService.sendSecurityAlert(userData, alertType, details);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/twilio/two-factor', async (req, res) => {
    try {
        const { phone, code } = req.body;
        
        if (!phone || !code) {
            return res.status(400).json({ error: 'Phone number and code required' });
        }

        const result = await twilioService.sendTwoFactorCode(phone, code);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/twilio/stats', authenticateToken, async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const stats = await twilioService.getMessageStats(parseInt(days));
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/twilio/webhook', async (req, res) => {
    try {
        // Handle Twilio delivery status webhooks
        const { MessageSid, MessageStatus, ErrorCode } = req.body;
        
        const result = await twilioService.handleDeliveryStatus(MessageSid, MessageStatus, ErrorCode);
        
        res.status(200).json({ received: true, result });
    } catch (error) {
        console.error('Twilio webhook error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Google Maps Routes
router.post('/maps/validate-address', authenticateToken, async (req, res) => {
    try {
        const { address } = req.body;
        
        if (!address) {
            return res.status(400).json({ error: 'Address data required' });
        }

        const result = await googleMapsService.validateAddress(address);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/maps/geocode', authenticateToken, async (req, res) => {
    try {
        const { address } = req.body;
        
        if (!address) {
            return res.status(400).json({ error: 'Address string required' });
        }

        const result = await googleMapsService.geocodeAddress(address);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/maps/reverse-geocode', authenticateToken, async (req, res) => {
    try {
        const { lat, lng } = req.body;
        
        if (!lat || !lng) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const result = await googleMapsService.reverseGeocode(lat, lng);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/maps/find-branches', authenticateToken, async (req, res) => {
    try {
        const { userLocation, radius = 25 } = req.body;
        
        if (!userLocation || !userLocation.lat || !userLocation.lng) {
            return res.status(400).json({ error: 'User location (lat, lng) required' });
        }

        const result = await googleMapsService.findNearbyBranches(userLocation, radius);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/maps/directions', authenticateToken, async (req, res) => {
    try {
        const { from, to } = req.body;
        
        if (!from || !to) {
            return res.status(400).json({ error: 'From and to locations required' });
        }

        const result = await googleMapsService.getDirections(from, to);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/maps/verify-business', authenticateToken, async (req, res) => {
    try {
        const { businessData } = req.body;
        
        if (!businessData) {
            return res.status(400).json({ error: 'Business address data required' });
        }

        const result = await googleMapsService.verifyBusinessAddress(businessData);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/maps/assess-risk', authenticateToken, async (req, res) => {
    try {
        const { address } = req.body;
        
        if (!address) {
            return res.status(400).json({ error: 'Address required for risk assessment' });
        }

        const result = await googleMapsService.assessLocationRisk(address);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Combined workflow routes
router.post('/workflow/loan-approval', authenticateToken, async (req, res) => {
    try {
        const { loanData, applicantData } = req.body;
        
        const workflow = {
            step1: null, // Address verification
            step2: null, // Document generation
            step3: null, // SMS notification
            success: false
        };

        // Step 1: Verify applicant address
        workflow.step1 = await googleMapsService.validateAddress({
            street: applicantData.address,
            city: applicantData.city,
            state: applicantData.state,
            zipCode: applicantData.zipCode
        });

        // Step 2: Create loan documents
        if (workflow.step1.success) {
            workflow.step2 = await docusignService.createLoanAgreementEnvelope(loanData, {
                email: applicantData.email,
                name: `${applicantData.firstName} ${applicantData.lastName}`
            });
        }

        // Step 3: Send approval SMS
        if (workflow.step2?.success) {
            workflow.step3 = await twilioService.sendApplicationStatusSMS(applicantData, 'approved');
        }

        workflow.success = workflow.step1?.success && workflow.step2?.success && workflow.step3?.success;

        res.json({
            success: workflow.success,
            workflow: workflow,
            nextSteps: workflow.success ? [
                'Applicant will receive SMS notification',
                'Documents are ready for signing',
                'Address has been verified'
            ] : [
                'Review failed steps',
                'Address verification may be needed',
                'Manual review required'
            ]
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/workflow/payment-followup', authenticateToken, async (req, res) => {
    try {
        const { loanData, borrowerData, daysOverdue } = req.body;
        
        const followupActions = [];

        // Send payment reminder SMS
        const smsResult = await twilioService.sendPaymentReminder(loanData, -daysOverdue);
        followupActions.push({
            action: 'sms_reminder',
            success: smsResult.success,
            details: smsResult
        });

        // Assess location risk if severely overdue
        if (daysOverdue > 30) {
            const riskAssessment = await googleMapsService.assessLocationRisk(borrowerData.address);
            followupActions.push({
                action: 'risk_assessment',
                success: riskAssessment.riskLevel !== 'unknown',
                details: riskAssessment
            });
        }

        res.json({
            success: true,
            daysOverdue: daysOverdue,
            actionsCompleted: followupActions.length,
            followupActions: followupActions
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Integration status and health check
router.get('/status', async (req, res) => {
    try {
        const status = {
            docusign: {
                configured: docusignService.isConfigured,
                status: docusignService.isConfigured ? 'active' : 'mock'
            },
            twilio: {
                configured: twilioService.isConfigured,
                status: twilioService.isConfigured ? 'active' : 'mock'
            },
            googleMaps: {
                configured: googleMapsService.isConfigured,
                status: googleMapsService.isConfigured ? 'active' : 'mock'
            },
            overall: 'operational'
        };

        res.json(status);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;