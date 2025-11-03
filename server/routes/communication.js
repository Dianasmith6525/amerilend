const express = require('express');
const router = express.Router();
const CommunicationController = require('../controllers/communicationController');

// Initialize controller
const communicationController = new CommunicationController();

/**
 * Communication Routes
 * Handles all multi-channel communication endpoints
 */

// Dashboard Routes
/**
 * GET /communication/dashboard
 * Get communication dashboard data
 */
router.get('/dashboard', async (req, res) => {
    await communicationController.getCommunicationDashboard(req, res);
});

// Message Routes
/**
 * POST /communication/message
 * Send a single message
 * Body: { customerId, channel, template, personalizedData, priority?, scheduledAt? }
 */
router.post('/message', async (req, res) => {
    await communicationController.sendMessage(req, res);
});

/**
 * POST /communication/bulk
 * Send bulk messages
 * Body: { customerIds, channel, template, personalizedData, priority?, scheduledAt? }
 */
router.post('/bulk', async (req, res) => {
    await communicationController.sendBulkMessage(req, res);
});

// Template Routes
/**
 * GET /communication/templates
 * Get message templates
 * Query: ?channel=EMAIL&category=loan
 */
router.get('/templates', async (req, res) => {
    await communicationController.getMessageTemplates(req, res);
});

// Channel Routes
/**
 * GET /communication/channels
 * Get available communication channels
 */
router.get('/channels', async (req, res) => {
    await communicationController.getChannels(req, res);
});

// History Routes
/**
 * GET /communication/history
 * Get communication history with filtering
 * Query: ?customerId=123&channel=EMAIL&template=LOAN_APPROVED&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=50
 */
router.get('/history', async (req, res) => {
    await communicationController.getCommunicationHistory(req, res);
});

// Customer Preferences Routes
/**
 * GET /communication/preferences/:customerId
 * Get customer communication preferences
 */
router.get('/preferences/:customerId', async (req, res) => {
    await communicationController.getCustomerPreferences(req, res);
});

/**
 * PUT /communication/preferences/:customerId
 * Update customer communication preferences
 * Body: { channels: { EMAIL: true, SMS: false }, quietHours: {...}, optOut: false }
 */
router.put('/preferences/:customerId', async (req, res) => {
    await communicationController.updateCustomerPreferences(req, res);
});

// Automation Routes
/**
 * GET /communication/automation
 * Get automation rules
 */
router.get('/automation', async (req, res) => {
    await communicationController.getAutomationRules(req, res);
});

// Statistics Routes
/**
 * GET /communication/stats
 * Get communication statistics
 */
router.get('/stats', async (req, res) => {
    await communicationController.getCommunicationStats(req, res);
});

// Testing Routes
/**
 * POST /communication/test/message
 * Test message delivery
 * Body: { channel, customerId?, template? }
 */
router.post('/test/message', async (req, res) => {
    await communicationController.testMessageDelivery(req, res);
});

/**
 * POST /communication/test/notifications
 * Send test notifications to multiple channels
 */
router.post('/test/notifications', async (req, res) => {
    await communicationController.sendTestNotification(req, res);
});

/**
 * GET /communication/test/system
 * Test communication system health
 */
router.get('/test/system', async (req, res) => {
    await communicationController.testCommunicationSystem(req, res);
});

module.exports = router;

/**
 * Example Usage:
 * 
 * 1. Send a single message:
 * POST /api/communication/message
 * {
 *   "customerId": "CUST_12345",
 *   "channel": "EMAIL",
 *   "template": "LOAN_APPROVED",
 *   "personalizedData": {
 *     "customerName": "John Doe",
 *     "loanAmount": 50000,
 *     "loanId": "LOAN_67890"
 *   }
 * }
 * 
 * 2. Send bulk messages:
 * POST /api/communication/bulk
 * {
 *   "customerIds": ["CUST_12345", "CUST_12346"],
 *   "channel": "SMS",
 *   "template": "PAYMENT_REMINDER",
 *   "personalizedData": {
 *     "dueDate": "2024-01-15",
 *     "amount": "$250.00"
 *   }
 * }
 * 
 * 3. Get communication history:
 * GET /api/communication/history?customerId=CUST_12345&channel=EMAIL&page=1&limit=20
 * 
 * 4. Update customer preferences:
 * PUT /api/communication/preferences/CUST_12345
 * {
 *   "channels": {
 *     "EMAIL": true,
 *     "SMS": true,
 *     "VOICE": false,
 *     "CHAT": true
 *   },
 *   "quietHours": {
 *     "enabled": true,
 *     "start": "22:00",
 *     "end": "08:00"
 *   },
 *   "optOut": false
 * }
 * 
 * 5. Test message delivery:
 * POST /api/communication/test/message
 * {
 *   "channel": "EMAIL",
 *   "template": "WELCOME_NEW_CUSTOMER"
 * }
 */