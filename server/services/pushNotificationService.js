const webpush = require('web-push');
const crypto = require('crypto');

class PushNotificationService {
    constructor() {
        this.configured = false;
        this.vapidKeys = null;
        this.subscriptions = new Map(); // In production, use database
        
        this.initializeService();
    }

    initializeService() {
        try {
            // Check if VAPID keys are configured
            if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
                this.vapidKeys = {
                    publicKey: process.env.VAPID_PUBLIC_KEY,
                    privateKey: process.env.VAPID_PRIVATE_KEY
                };
                
                webpush.setVapidDetails(
                    'mailto:support@amerilend.com',
                    this.vapidKeys.publicKey,
                    this.vapidKeys.privateKey
                );
                
                this.configured = true;
                console.log('📬 Push notification service configured');
            } else {
                // Generate VAPID keys for development
                this.vapidKeys = webpush.generateVAPIDKeys();
                console.log('⚠️ Push notifications in mock mode - configure VAPID keys for production');
                console.log('📋 Generated VAPID Keys:');
                console.log(`   Public Key: ${this.vapidKeys.publicKey}`);
                console.log(`   Private Key: ${this.vapidKeys.privateKey}`);
            }
        } catch (error) {
            console.error('❌ Failed to initialize push notification service:', error);
        }
    }

    // Get VAPID public key for client subscription
    getVapidPublicKey() {
        return this.vapidKeys?.publicKey || null;
    }

    // Subscribe user to push notifications
    async subscribe(userId, subscription) {
        try {
            // Validate subscription
            if (!subscription || !subscription.endpoint || !subscription.keys) {
                throw new Error('Invalid subscription object');
            }

            // Store subscription (in production, save to database)
            this.subscriptions.set(userId, {
                ...subscription,
                subscribedAt: new Date(),
                userId: userId
            });

            console.log(`📬 User ${userId} subscribed to push notifications`);
            
            // Send welcome notification
            await this.sendNotification(userId, {
                title: '🎉 Welcome to AmeriLend!',
                body: 'You\'ll now receive important loan updates and notifications.',
                icon: '/assets/logo-192.png',
                badge: '/assets/badge-72.png',
                tag: 'welcome',
                data: {
                    url: '/dashboard',
                    type: 'welcome'
                }
            });

            return { success: true, subscribed: true };
        } catch (error) {
            console.error('❌ Failed to subscribe user to push notifications:', error);
            throw error;
        }
    }

    // Unsubscribe user from push notifications
    async unsubscribe(userId) {
        try {
            this.subscriptions.delete(userId);
            console.log(`📬 User ${userId} unsubscribed from push notifications`);
            return { success: true, unsubscribed: true };
        } catch (error) {
            console.error('❌ Failed to unsubscribe user:', error);
            throw error;
        }
    }

    // Send notification to specific user
    async sendNotification(userId, notificationData) {
        try {
            if (!this.configured) {
                console.log('📬 MOCK PUSH NOTIFICATION:');
                console.log(`   To: User ${userId}`);
                console.log(`   Title: ${notificationData.title}`);
                console.log(`   Body: ${notificationData.body}`);
                console.log(`   Data:`, notificationData.data);
                return { success: true, mock: true };
            }

            const subscription = this.subscriptions.get(userId);
            if (!subscription) {
                throw new Error(`No subscription found for user ${userId}`);
            }

            const payload = JSON.stringify({
                title: notificationData.title,
                body: notificationData.body,
                icon: notificationData.icon || '/assets/logo-192.png',
                badge: notificationData.badge || '/assets/badge-72.png',
                tag: notificationData.tag || 'amerilend-notification',
                data: notificationData.data || {},
                actions: notificationData.actions || [
                    { action: 'view', title: 'View' },
                    { action: 'dismiss', title: 'Dismiss' }
                ],
                vibrate: notificationData.vibrate || [200, 100, 200],
                requireInteraction: notificationData.requireInteraction || false
            });

            const result = await webpush.sendNotification(subscription, payload);
            console.log(`📬 Push notification sent to user ${userId}`);
            
            return { 
                success: true, 
                result: result,
                notification: notificationData 
            };
        } catch (error) {
            console.error(`❌ Failed to send push notification to user ${userId}:`, error);
            
            // Remove invalid subscription
            if (error.statusCode === 410) {
                this.subscriptions.delete(userId);
                console.log(`🗑️ Removed invalid subscription for user ${userId}`);
            }
            
            throw error;
        }
    }

    // Send notification to multiple users
    async sendBulkNotification(userIds, notificationData) {
        try {
            const results = [];
            
            for (const userId of userIds) {
                try {
                    const result = await this.sendNotification(userId, notificationData);
                    results.push({ userId, success: true, result });
                } catch (error) {
                    results.push({ userId, success: false, error: error.message });
                }
            }
            
            const successful = results.filter(r => r.success).length;
            const failed = results.filter(r => !r.success).length;
            
            console.log(`📬 Bulk notification sent: ${successful} successful, ${failed} failed`);
            
            return {
                success: true,
                total: userIds.length,
                successful,
                failed,
                results
            };
        } catch (error) {
            console.error('❌ Failed to send bulk notifications:', error);
            throw error;
        }
    }

    // Send loan-related notifications
    async sendLoanNotification(userId, loanData, notificationType) {
        const notifications = {
            'application_received': {
                title: '📋 Application Received',
                body: `Your loan application #${loanData.applicationId} has been received and is being reviewed.`,
                data: { 
                    url: `/loans/${loanData.applicationId}`,
                    type: 'loan_status',
                    loanId: loanData.applicationId
                }
            },
            'application_approved': {
                title: '✅ Loan Approved!',
                body: `Congratulations! Your loan application for $${loanData.amount?.toLocaleString()} has been approved.`,
                data: { 
                    url: `/loans/${loanData.applicationId}`,
                    type: 'loan_approved',
                    loanId: loanData.applicationId
                }
            },
            'application_denied': {
                title: '❌ Application Decision',
                body: `Your loan application #${loanData.applicationId} has been denied. View details for more information.`,
                data: { 
                    url: `/loans/${loanData.applicationId}`,
                    type: 'loan_denied',
                    loanId: loanData.applicationId
                }
            },
            'payment_due': {
                title: '💰 Payment Reminder',
                body: `Your loan payment of $${loanData.paymentAmount} is due on ${loanData.dueDate}.`,
                data: { 
                    url: `/loans/${loanData.loanId}/payment`,
                    type: 'payment_due',
                    loanId: loanData.loanId
                }
            },
            'payment_received': {
                title: '✅ Payment Received',
                body: `We've received your payment of $${loanData.paymentAmount}. Thank you!`,
                data: { 
                    url: `/loans/${loanData.loanId}`,
                    type: 'payment_received',
                    loanId: loanData.loanId
                }
            },
            'document_required': {
                title: '📄 Documents Required',
                body: `Please upload the required documents for your loan application #${loanData.applicationId}.`,
                data: { 
                    url: `/loans/${loanData.applicationId}/documents`,
                    type: 'documents_required',
                    loanId: loanData.applicationId
                }
            },
            'loan_funded': {
                title: '🎉 Loan Funded!',
                body: `Your loan has been funded! $${loanData.amount?.toLocaleString()} has been deposited to your account.`,
                data: { 
                    url: `/loans/${loanData.loanId}`,
                    type: 'loan_funded',
                    loanId: loanData.loanId
                }
            }
        };

        const notification = notifications[notificationType];
        if (!notification) {
            throw new Error(`Unknown notification type: ${notificationType}`);
        }

        return await this.sendNotification(userId, notification);
    }

    // Send security notifications
    async sendSecurityNotification(userId, securityData, notificationType) {
        const notifications = {
            'login_new_device': {
                title: '🔒 New Device Login',
                body: `New login detected from ${securityData.device} at ${securityData.location}.`,
                data: { 
                    url: '/security',
                    type: 'security_alert',
                    urgent: true
                }
            },
            'password_changed': {
                title: '🔑 Password Changed',
                body: 'Your account password has been successfully changed.',
                data: { 
                    url: '/security',
                    type: 'password_change'
                }
            },
            'suspicious_activity': {
                title: '⚠️ Security Alert',
                body: 'Suspicious activity detected on your account. Please review your recent activity.',
                data: { 
                    url: '/security',
                    type: 'security_alert',
                    urgent: true
                }
            },
            'account_locked': {
                title: '🔒 Account Locked',
                body: 'Your account has been temporarily locked due to multiple failed login attempts.',
                data: { 
                    url: '/security/unlock',
                    type: 'account_locked',
                    urgent: true
                }
            }
        };

        const notification = notifications[notificationType];
        if (!notification) {
            throw new Error(`Unknown security notification type: ${notificationType}`);
        }

        // Security notifications are high priority
        notification.requireInteraction = true;
        notification.vibrate = [200, 100, 200, 100, 200];

        return await this.sendNotification(userId, notification);
    }

    // Send promotional notifications
    async sendPromotionalNotification(userId, promoData) {
        const notification = {
            title: promoData.title || '🎁 Special Offer from AmeriLend',
            body: promoData.body || 'Check out our latest loan offers and promotions.',
            icon: '/assets/logo-192.png',
            badge: '/assets/badge-72.png',
            tag: 'promotion',
            data: {
                url: promoData.url || '/promotions',
                type: 'promotion',
                promoId: promoData.id
            },
            actions: [
                { action: 'view_offer', title: 'View Offer' },
                { action: 'dismiss', title: 'Not Interested' }
            ]
        };

        return await this.sendNotification(userId, notification);
    }

    // Get subscription statistics
    getStatistics() {
        return {
            totalSubscriptions: this.subscriptions.size,
            configured: this.configured,
            vapidConfigured: !!this.vapidKeys,
            subscriptions: Array.from(this.subscriptions.entries()).map(([userId, sub]) => ({
                userId,
                subscribedAt: sub.subscribedAt,
                endpoint: sub.endpoint.substring(0, 50) + '...'
            }))
        };
    }

    // Test push notification
    async testNotification(userId) {
        return await this.sendNotification(userId, {
            title: '🧪 Test Notification',
            body: 'This is a test notification from AmeriLend. Your push notifications are working correctly!',
            tag: 'test',
            data: {
                url: '/dashboard',
                type: 'test'
            }
        });
    }

    // Schedule periodic notifications (e.g., payment reminders)
    schedulePeriodicNotifications() {
        // This would integrate with a job scheduler in production
        console.log('📅 Periodic notification scheduler would be set up here');
    }
}

module.exports = PushNotificationService;