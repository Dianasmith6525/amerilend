const express = require('express');
const router = express.Router();
const PushNotificationService = require('../services/pushNotificationService');
const { authenticateToken } = require('../middleware/auth');

// Initialize push notification service
const pushService = new PushNotificationService();

// Get VAPID public key for client subscription
router.get('/vapid-public-key', (req, res) => {
    try {
        const publicKey = pushService.getVapidPublicKey();
        
        if (!publicKey) {
            return res.status(503).json({
                error: 'Push notifications not configured',
                message: 'VAPID keys not set up'
            });
        }
        
        res.json({
            success: true,
            publicKey: publicKey
        });
    } catch (error) {
        console.error('Failed to get VAPID public key:', error);
        res.status(500).json({
            error: 'Failed to get VAPID public key',
            message: error.message
        });
    }
});

// Subscribe to push notifications
router.post('/subscribe', authenticateToken, async (req, res) => {
    try {
        const { subscription } = req.body;
        const userId = req.user.id;
        
        if (!subscription) {
            return res.status(400).json({
                error: 'Subscription object required',
                message: 'Please provide a valid push subscription'
            });
        }
        
        const result = await pushService.subscribe(userId, subscription);
        
        res.json({
            success: true,
            message: 'Successfully subscribed to push notifications',
            result: result
        });
    } catch (error) {
        console.error('Failed to subscribe to push notifications:', error);
        res.status(500).json({
            error: 'Failed to subscribe',
            message: error.message
        });
    }
});

// Unsubscribe from push notifications
router.post('/unsubscribe', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        const result = await pushService.unsubscribe(userId);
        
        res.json({
            success: true,
            message: 'Successfully unsubscribed from push notifications',
            result: result
        });
    } catch (error) {
        console.error('Failed to unsubscribe from push notifications:', error);
        res.status(500).json({
            error: 'Failed to unsubscribe',
            message: error.message
        });
    }
});

// Send test notification
router.post('/test', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        const result = await pushService.testNotification(userId);
        
        res.json({
            success: true,
            message: 'Test notification sent',
            result: result
        });
    } catch (error) {
        console.error('Failed to send test notification:', error);
        res.status(500).json({
            error: 'Failed to send test notification',
            message: error.message
        });
    }
});

// Send loan notification (admin/system use)
router.post('/loan-notification', authenticateToken, async (req, res) => {
    try {
        const { userId, loanData, notificationType } = req.body;
        
        if (!userId || !loanData || !notificationType) {
            return res.status(400).json({
                error: 'Missing required fields',
                message: 'userId, loanData, and notificationType are required'
            });
        }
        
        const result = await pushService.sendLoanNotification(userId, loanData, notificationType);
        
        res.json({
            success: true,
            message: 'Loan notification sent',
            result: result
        });
    } catch (error) {
        console.error('Failed to send loan notification:', error);
        res.status(500).json({
            error: 'Failed to send loan notification',
            message: error.message
        });
    }
});

// Send security notification
router.post('/security-notification', authenticateToken, async (req, res) => {
    try {
        const { userId, securityData, notificationType } = req.body;
        
        if (!userId || !securityData || !notificationType) {
            return res.status(400).json({
                error: 'Missing required fields',
                message: 'userId, securityData, and notificationType are required'
            });
        }
        
        const result = await pushService.sendSecurityNotification(userId, securityData, notificationType);
        
        res.json({
            success: true,
            message: 'Security notification sent',
            result: result
        });
    } catch (error) {
        console.error('Failed to send security notification:', error);
        res.status(500).json({
            error: 'Failed to send security notification',
            message: error.message
        });
    }
});

// Send promotional notification
router.post('/promotional-notification', authenticateToken, async (req, res) => {
    try {
        const { userId, promoData } = req.body;
        
        if (!userId || !promoData) {
            return res.status(400).json({
                error: 'Missing required fields',
                message: 'userId and promoData are required'
            });
        }
        
        const result = await pushService.sendPromotionalNotification(userId, promoData);
        
        res.json({
            success: true,
            message: 'Promotional notification sent',
            result: result
        });
    } catch (error) {
        console.error('Failed to send promotional notification:', error);
        res.status(500).json({
            error: 'Failed to send promotional notification',
            message: error.message
        });
    }
});

// Send bulk notification (admin only)
router.post('/bulk', authenticateToken, async (req, res) => {
    try {
        // Check if user has admin privileges
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Access denied',
                message: 'Admin privileges required for bulk notifications'
            });
        }
        
        const { userIds, notificationData } = req.body;
        
        if (!userIds || !Array.isArray(userIds) || !notificationData) {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'userIds array and notificationData are required'
            });
        }
        
        const result = await pushService.sendBulkNotification(userIds, notificationData);
        
        res.json({
            success: true,
            message: 'Bulk notification sent',
            result: result
        });
    } catch (error) {
        console.error('Failed to send bulk notification:', error);
        res.status(500).json({
            error: 'Failed to send bulk notification',
            message: error.message
        });
    }
});

// Get push notification statistics
router.get('/stats', authenticateToken, (req, res) => {
    try {
        // Check if user has admin privileges
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Access denied',
                message: 'Admin privileges required to view statistics'
            });
        }
        
        const stats = pushService.getStatistics();
        
        res.json({
            success: true,
            statistics: stats
        });
    } catch (error) {
        console.error('Failed to get push notification statistics:', error);
        res.status(500).json({
            error: 'Failed to get statistics',
            message: error.message
        });
    }
});

// PWA installation status
router.get('/install-status', (req, res) => {
    res.json({
        success: true,
        pwaSupported: true,
        features: {
            serviceWorker: 'serviceWorker' in global,
            pushNotifications: 'PushManager' in global,
            notifications: 'Notification' in global,
            backgroundSync: 'sync' in global,
            periodicBackgroundSync: 'periodicSync' in global
        },
        manifest: '/manifest.json',
        serviceWorker: '/sw.js'
    });
});

// Get PWA configuration
router.get('/config', (req, res) => {
    res.json({
        success: true,
        config: {
            name: 'AmeriLend',
            shortName: 'AmeriLend',
            description: 'Smart loan platform with AI-powered processing',
            version: '1.0.0',
            offline: {
                enabled: true,
                fallbackPage: '/offline.html',
                cacheStrategies: {
                    api: 'NetworkFirst',
                    images: 'CacheFirst',
                    static: 'StaleWhileRevalidate'
                }
            },
            pushNotifications: {
                enabled: pushService.configured,
                vapidConfigured: !!pushService.getVapidPublicKey()
            },
            backgroundSync: {
                enabled: true,
                maxRetries: 3,
                retryInterval: '5m'
            }
        }
    });
});

// Handle service worker updates
router.post('/sw-update', (req, res) => {
    res.json({
        success: true,
        message: 'Service worker update check completed',
        timestamp: new Date().toISOString()
    });
});

// PWA analytics endpoint
router.post('/analytics', (req, res) => {
    try {
        const { event, data } = req.body;
        
        // Log PWA analytics events
        console.log(`📊 PWA Analytics - Event: ${event}`, data);
        
        // In production, you would store these analytics
        res.json({
            success: true,
            message: 'Analytics event recorded'
        });
    } catch (error) {
        console.error('Failed to record PWA analytics:', error);
        res.status(500).json({
            error: 'Failed to record analytics',
            message: error.message
        });
    }
});

// Get offline data for sync
router.get('/offline-data', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Return essential data for offline use
        const offlineData = {
            user: {
                id: userId,
                name: req.user.name || 'User',
                email: req.user.email
            },
            loans: [
                // Mock loan data - in production, fetch from database
                {
                    id: 'LOAN-001',
                    amount: 25000,
                    status: 'active',
                    nextPayment: '2025-12-01',
                    paymentAmount: 587.50
                }
            ],
            applications: [
                // Mock application data
                {
                    id: 'APP-001',
                    status: 'under_review',
                    amount: 15000,
                    submittedAt: '2025-11-01'
                }
            ],
            calculators: {
                maxLoanAmount: 100000,
                minLoanAmount: 1000,
                interestRates: {
                    personal: { min: 6.99, max: 24.99 },
                    auto: { min: 3.99, max: 18.99 },
                    home: { min: 3.50, max: 8.99 }
                }
            },
            lastSync: new Date().toISOString()
        };
        
        res.json({
            success: true,
            data: offlineData
        });
    } catch (error) {
        console.error('Failed to get offline data:', error);
        res.status(500).json({
            error: 'Failed to get offline data',
            message: error.message
        });
    }
});

module.exports = router;