/**
 * AmeriLend Platform - Twilio Integration Middleware
 * Enhanced SMS functionality with smart triggers and automation
 */

const TwilioSMSService = require('../services/twilio-sms');

class TwilioIntegrationMiddleware {
    constructor() {
        this.smsService = new TwilioSMSService();
        
        // Event-driven SMS triggers
        this.eventTriggers = {
            'user.registered': this.handleUserRegistered.bind(this),
            'user.login.failed': this.handleFailedLogin.bind(this),
            'loan.submitted': this.handleLoanSubmitted.bind(this),
            'loan.approved': this.handleLoanApproved.bind(this),
            'loan.rejected': this.handleLoanRejected.bind(this),
            'payment.due': this.handlePaymentDue.bind(this),
            'payment.received': this.handlePaymentReceived.bind(this),
            'payment.late': this.handleLatePayment.bind(this),
            'document.required': this.handleDocumentRequired.bind(this),
            'document.approved': this.handleDocumentApproved.bind(this),
            'security.alert': this.handleSecurityAlert.bind(this),
            'system.maintenance': this.handleMaintenanceAlert.bind(this)
        };
        
        console.log('📱 Twilio Integration Middleware initialized');
    }
    
    /**
     * Event listener middleware for automatic SMS triggers
     */
    eventListener() {
        return (req, res, next) => {
            // Extend response object with SMS trigger capability
            const originalJson = res.json;
            
            res.json = function(data) {
                // Check if response indicates an event that should trigger SMS
                if (data && data.event && req.user) {
                    const eventName = data.event;
                    const eventData = data.eventData || data;
                    
                    // Trigger SMS asynchronously (don't block response)
                    setImmediate(() => {
                        this.triggerEventSMS(eventName, eventData, req.user);
                    });
                }
                
                return originalJson.call(this, data);
            }.bind(this);
            
            next();
        };
    }
    
    /**
     * Trigger SMS based on application events
     */
    async triggerEventSMS(eventName, eventData, user) {
        try {
            const handler = this.eventTriggers[eventName];
            if (handler && user.phoneNumber && user.smsNotifications !== false) {
                await handler(eventData, user);
            }
        } catch (error) {
            console.error(`📱 Event SMS trigger error for ${eventName}:`, error.message);
        }
    }
    
    /**
     * Handle user registration event
     */
    async handleUserRegistered(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendWelcomeSMS(user.phoneNumber, {
            firstName: user.firstName,
            lastName: user.lastName
        });
        
        console.log(`📱 Welcome SMS sent to new user: ${user.id}`);
    }
    
    /**
     * Handle failed login attempts
     */
    async handleFailedLogin(eventData, user) {
        if (!user.phoneNumber) return;
        
        // Only send SMS after multiple failed attempts to avoid spam
        if (eventData.attemptCount >= 3) {
            await this.smsService.sendSMS(user.phoneNumber, 'accountLocked', {
                attemptCount: eventData.attemptCount,
                lockTime: eventData.lockTime || '30 minutes'
            });
            
            console.log(`📱 Security alert SMS sent for failed logins: ${user.id}`);
        }
    }
    
    /**
     * Handle loan application submission
     */
    async handleLoanSubmitted(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendLoanSubmissionSMS(user.phoneNumber, {
            id: eventData.loanId,
            amount: eventData.amount
        });
        
        console.log(`📱 Loan submission SMS sent: ${eventData.loanId}`);
    }
    
    /**
     * Handle loan approval
     */
    async handleLoanApproved(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendLoanApprovalSMS(user.phoneNumber, {
            id: eventData.loanId,
            amount: eventData.amount,
            terms: eventData.terms
        });
        
        console.log(`📱 Loan approval SMS sent: ${eventData.loanId}`);
    }
    
    /**
     * Handle loan rejection
     */
    async handleLoanRejected(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'loanRejected', {
            loanId: eventData.loanId,
            reason: eventData.reason,
            detailsUrl: `${process.env.BASE_URL}/loan/${eventData.loanId}/details`
        });
        
        console.log(`📱 Loan rejection SMS sent: ${eventData.loanId}`);
    }
    
    /**
     * Handle payment due notifications
     */
    async handlePaymentDue(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendPaymentReminderSMS(user.phoneNumber, {
            id: eventData.paymentId,
            amount: eventData.amount,
            dueDate: eventData.dueDate,
            loanId: eventData.loanId
        });
        
        console.log(`📱 Payment due SMS sent: ${eventData.paymentId}`);
    }
    
    /**
     * Handle payment received confirmation
     */
    async handlePaymentReceived(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'paymentReceived', {
            amount: this.formatCurrency(eventData.amount),
            loanId: eventData.loanId,
            confirmationNumber: eventData.confirmationNumber
        });
        
        console.log(`📱 Payment confirmation SMS sent: ${eventData.paymentId}`);
    }
    
    /**
     * Handle late payment notifications
     */
    async handleLatePayment(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'latePayment', {
            loanId: eventData.loanId,
            amount: this.formatCurrency(eventData.amount),
            daysPastDue: eventData.daysPastDue,
            lateFee: this.formatCurrency(eventData.lateFee),
            paymentUrl: `${process.env.BASE_URL}/payment/${eventData.paymentId}`
        });
        
        console.log(`📱 Late payment SMS sent: ${eventData.paymentId}`);
    }
    
    /**
     * Handle document required notifications
     */
    async handleDocumentRequired(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'documentRequired', {
            loanId: eventData.loanId,
            documentTypes: eventData.documentTypes.join(', '),
            uploadUrl: `${process.env.BASE_URL}/documents/upload/${eventData.loanId}`
        });
        
        console.log(`📱 Document required SMS sent: ${eventData.loanId}`);
    }
    
    /**
     * Handle document approval notifications
     */
    async handleDocumentApproved(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'documentApproved', {
            loanId: eventData.loanId,
            documentType: eventData.documentType
        });
        
        console.log(`📱 Document approval SMS sent: ${eventData.loanId}`);
    }
    
    /**
     * Handle security alerts
     */
    async handleSecurityAlert(eventData, user) {
        if (!user.phoneNumber) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'accountLocked', {
            alertType: eventData.alertType,
            timestamp: new Date().toLocaleString(),
            action: eventData.action
        });
        
        console.log(`📱 Security alert SMS sent: ${user.id}`);
    }
    
    /**
     * Handle system maintenance alerts
     */
    async handleMaintenanceAlert(eventData, user) {
        if (!user.phoneNumber || !user.maintenanceNotifications) return;
        
        await this.smsService.sendSMS(user.phoneNumber, 'maintenanceAlert', {
            maintenanceTime: eventData.startTime,
            duration: eventData.duration,
            affectedServices: eventData.services.join(', ')
        });
        
        console.log(`📱 Maintenance alert SMS sent: ${user.id}`);
    }
    
    /**
     * Smart SMS scheduling middleware
     */
    smartScheduling() {
        return async (req, res, next) => {
            // Add smart scheduling capabilities to requests
            req.scheduleSmartSMS = async (phoneNumber, template, templateData, options = {}) => {
                return await this.scheduleSmartSMS(phoneNumber, template, templateData, options);
            };
            
            next();
        };
    }
    
    /**
     * Schedule SMS with intelligent timing
     */
    async scheduleSmartSMS(phoneNumber, template, templateData, options = {}) {
        try {
            // Get user's timezone and preferences
            const userTimezone = options.timezone || 'America/New_York';
            const preferredTime = options.preferredTime || { start: 9, end: 21 }; // 9 AM to 9 PM
            
            // Calculate optimal send time
            const sendTime = this.calculateOptimalSendTime(userTimezone, preferredTime, options.urgency);
            
            if (sendTime <= Date.now()) {
                // Send immediately if optimal time is now or past
                return await this.smsService.sendSMS(phoneNumber, template, templateData, options);
            } else {
                // Schedule for later
                return await this.scheduleSMS(phoneNumber, template, templateData, sendTime, options);
            }
            
        } catch (error) {
            console.error('📱 Smart scheduling error:', error.message);
            // Fallback to immediate send
            return await this.smsService.sendSMS(phoneNumber, template, templateData, options);
        }
    }
    
    /**
     * Calculate optimal send time based on user preferences and urgency
     */
    calculateOptimalSendTime(timezone, preferredTime, urgency = 'normal') {
        const now = new Date();
        const userTime = new Date(now.toLocaleString("en-US", { timeZone: timezone }));
        const currentHour = userTime.getHours();
        
        // High urgency messages send immediately
        if (urgency === 'high' || urgency === 'urgent') {
            return now.getTime();
        }
        
        // Check if current time is within preferred hours
        if (currentHour >= preferredTime.start && currentHour < preferredTime.end) {
            return now.getTime();
        }
        
        // Calculate next optimal time
        let nextSendTime = new Date(userTime);
        
        if (currentHour < preferredTime.start) {
            // Before preferred time - schedule for start of preferred window
            nextSendTime.setHours(preferredTime.start, 0, 0, 0);
        } else {
            // After preferred time - schedule for next day at start of preferred window
            nextSendTime.setDate(nextSendTime.getDate() + 1);
            nextSendTime.setHours(preferredTime.start, 0, 0, 0);
        }
        
        // Convert back to server timezone
        return nextSendTime.getTime();
    }
    
    /**
     * Schedule SMS for future delivery
     */
    async scheduleSMS(phoneNumber, template, templateData, sendTime, options = {}) {
        // In a production environment, this would use a job queue like Bull or Agenda
        // For now, we'll use setTimeout (not recommended for production)
        const delay = sendTime - Date.now();
        
        console.log(`📱 SMS scheduled for ${new Date(sendTime).toISOString()}`);
        
        setTimeout(async () => {
            try {
                await this.smsService.sendSMS(phoneNumber, template, templateData, options);
                console.log(`📱 Scheduled SMS sent: ${template}`);
            } catch (error) {
                console.error('📱 Scheduled SMS failed:', error.message);
            }
        }, delay);
        
        return {
            success: true,
            scheduled: true,
            sendTime: new Date(sendTime).toISOString(),
            template: template,
            phoneNumber: phoneNumber
        };
    }
    
    /**
     * Batch SMS processing middleware
     */
    batchProcessing() {
        return (req, res, next) => {
            // Add batch processing capabilities
            req.processBatchSMS = async (requests) => {
                return await this.processBatchSMS(requests);
            };
            
            next();
        };
    }
    
    /**
     * Process multiple SMS requests in batches
     */
    async processBatchSMS(requests) {
        const batchSize = 10;
        const results = [];
        
        for (let i = 0; i < requests.length; i += batchSize) {
            const batch = requests.slice(i, i + batchSize);
            
            const batchPromises = batch.map(async (request) => {
                try {
                    return await this.smsService.sendSMS(
                        request.phoneNumber,
                        request.template,
                        request.templateData,
                        request.options
                    );
                } catch (error) {
                    return {
                        success: false,
                        error: error.message,
                        phoneNumber: request.phoneNumber
                    };
                }
            });
            
            const batchResults = await Promise.allSettled(batchPromises);
            results.push(...batchResults.map(r => r.status === 'fulfilled' ? r.value : r.reason));
            
            // Add delay between batches to respect rate limits
            if (i + batchSize < requests.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        return results;
    }
    
    /**
     * SMS analytics middleware
     */
    analytics() {
        return (req, res, next) => {
            // Track SMS-related analytics
            req.trackSMSAnalytics = (eventType, data) => {
                this.trackSMSAnalytics(eventType, data, req.user);
            };
            
            next();
        };
    }
    
    /**
     * Track SMS analytics
     */
    trackSMSAnalytics(eventType, data, user) {
        // In production, this would send to analytics service
        console.log(`📊 SMS Analytics: ${eventType}`, {
            userId: user?.id,
            timestamp: new Date().toISOString(),
            data: data
        });
    }
    
    /**
     * Format currency helper
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }
    
    /**
     * Get middleware stack
     */
    getMiddleware() {
        return [
            this.eventListener(),
            this.smartScheduling(),
            this.batchProcessing(),
            this.analytics()
        ];
    }
}

module.exports = TwilioIntegrationMiddleware;