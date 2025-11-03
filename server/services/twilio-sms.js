/**
 * AmeriLend Platform - Twilio SMS Integration
 * Enterprise-grade SMS notification and communication system
 */

const twilio = require('twilio');

class TwilioSMSService {
    constructor() {
        // ✅ SECURITY FIX: Load Twilio credentials from environment variables
        this.accountSid = process.env.TWILIO_ACCOUNT_SID;
        this.authToken = process.env.TWILIO_AUTH_TOKEN;
        this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
        this.baseUrl = process.env.BASE_URL || 'https://amerilend.com';
        
        // Message history tracking
        this.messageHistory = new Map();
        
        // ✅ SECURITY: Validate all credentials are present
        if (!this.accountSid || !this.authToken || !this.phoneNumber) {
            console.warn('⚠️ WARNING: Twilio credentials not fully configured in environment variables.');
            console.warn('   Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env');
            console.warn('   SMS service will not work until credentials are provided.');
            this.client = null;
            return;
        }
        
        // Message templates
        this.templates = {
            // Verification
            verification: `🏦 AmeriLend Verification\n\nHi {firstName}! Your verification code is: {code}\n\nThis code expires in 15 minutes.\n\nDo not share this code with anyone.`,
            
            // Account notifications
            welcome: `🏦 Welcome to AmeriLend!\nYour account has been created successfully.\n\nGet started: {loginUrl}`,
            
            // Loan application notifications
            loanSubmitted: `📝 Loan Application Update\nApplication #{loanId} submitted successfully!\n\nWe'll review within 24-48 hours.\nTrack status: {statusUrl}`,
            
            loanApproved: `🎉 Congratulations!\nYour loan application #{loanId} for {amount} has been APPROVED!\n\n📋 Next steps: {nextStepsUrl}\n💰 Accept offer: {acceptUrl}`,
            
            loanRejected: `📋 Loan Application Update\nWe've reviewed application #{loanId}.\n\nUnfortunately, we cannot approve it at this time.\n\nDetails: {detailsUrl}\nContact us: {supportUrl}`,
            
            // Payment notifications
            paymentDue: `⏰ Payment Reminder\nLoan #{loanId}\nAmount due: {amount}\nDue date: {dueDate}\n\n💳 Pay now: {paymentUrl}`,
            
            paymentReceived: `✅ Payment Confirmed\nWe received your payment of {amount}\nLoan #{loanId}\n\nThank you!`,
            
            // Document notifications
            documentRequired: `📄 Action Required\nLoan #{loanId} needs additional documents:\n{documentList}\n\n📤 Upload here: {uploadUrl}`,
            
            documentApproved: `✅ Documents Approved\nAll documents for loan #{loanId} have been verified.\n\nStatus: {statusUrl}`,
            
            // Security notifications
            securityAlert: `🔐 Security Alert\nUnusual activity detected on your AmeriLend account.\n\nIf this wasn't you:\n📞 Call: {supportPhone}\n🔗 Secure link: {securityUrl}`
        };

        // Initialize Twilio client
        this.client = twilio(this.accountSid, this.authToken);
        console.log('✅ Twilio SMS Service initialized with account', this.accountSid.substring(0, 5) + '***');
    }

    formatPhoneNumber(phone) {
        if (!phone) return null;
        const digits = phone.replace(/\D/g, '');
        if (digits.length === 10) return '+1' + digits;
        if (digits.length === 11 && digits.startsWith('1')) return '+' + digits;
        return null;
    }

    formatCurrency(amount) {
        return amount.toLocaleString('en-US', { 
            style: 'currency', 
            currency: 'USD' 
        });
    }

    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    async sendSMS(phoneNumber, template, data, metadata = {}) {
        try {
            const formattedNumber = this.formatPhoneNumber(phoneNumber);
            if (!formattedNumber) {
                throw new Error('Invalid phone number format');
            }

            let message = this.templates[template];
            // Replace template variables with actual data
            Object.entries(data).forEach(([key, value]) => {
                message = message.replace(`{${key}}`, value);
            });

            const result = await this.client.messages.create({
                body: message,
                from: this.phoneNumber,
                to: formattedNumber
            });

            console.log(`✅ SMS sent successfully: ${template} to ${formattedNumber}`);
            return { success: true, messageSid: result.sid };
        } catch (error) {
            console.error(`❌ Failed to send SMS (${template}):`, error.message);
            throw error;
        }
    }

    // Loan Application Notifications
    async notifyLoanSubmitted(phoneNumber, loanId) {
        const metadata = { type: 'loan_submission', loanId };
        return this.sendSMS(phoneNumber, 'loanSubmitted', {
            loanId,
            statusUrl: `${this.baseUrl}/loans/${loanId}/status`
        }, metadata);
    }

    async notifyLoanApproved(phoneNumber, loanId, amount) {
        const metadata = { 
            type: 'loan_approval', 
            loanId,
            amount 
        };
        return this.sendSMS(phoneNumber, 'loanApproved', {
            loanId,
            amount: amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            nextStepsUrl: `${this.baseUrl}/loans/${loanId}/next-steps`,
            acceptUrl: `${this.baseUrl}/loans/${loanId}/accept`
        }, metadata);
    }

    async notifyLoanRejected(phoneNumber, loanId) {
        return this.sendSMS(phoneNumber, 'loanRejected', {
            loanId,
            detailsUrl: `${this.baseUrl}/loans/${loanId}/details`,
            supportUrl: `${this.baseUrl}/support`
        });
    }

    // Payment Notifications
    async notifyPaymentDue(phoneNumber, loanId, amount, dueDate) {
        return this.sendSMS(phoneNumber, 'paymentDue', {
            loanId,
            amount: amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            dueDate: new Date(dueDate).toLocaleDateString(),
            paymentUrl: `${this.baseUrl}/loans/${loanId}/pay`
        });
    }

    async notifyPaymentReceived(phoneNumber, loanId, amount) {
        return this.sendSMS(phoneNumber, 'paymentReceived', {
            loanId,
            amount: amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
        });
    }

    // Document Notifications
    async notifyDocumentsRequired(phoneNumber, loanId, documents) {
        return this.sendSMS(phoneNumber, 'documentRequired', {
            loanId,
            documentList: documents.join('\n- '),
            uploadUrl: `${this.baseUrl}/loans/${loanId}/documents/upload`
        });
    }

    async notifyDocumentsApproved(phoneNumber, loanId) {
        return this.sendSMS(phoneNumber, 'documentApproved', {
            loanId,
            statusUrl: `${this.baseUrl}/loans/${loanId}/status`
        });
    }

    // Security Notifications
    async notifySecurityAlert(phoneNumber, alertType) {
        return this.sendSMS(phoneNumber, 'securityAlert', {
            supportPhone: '1-800-AMERILEND',
            securityUrl: `${this.baseUrl}/security/verify`
        });
    }
    
    /**
     * Send SMS notification
     */
    async sendSMS(phoneNumber, templateName, templateData = {}, options = {}) {
        try {
            // Validate phone number
            if (!this.isValidPhoneNumber(phoneNumber)) {
                throw new Error('Invalid phone number format');
            }
            
            // Check rate limits
            if (!this.checkRateLimit(phoneNumber)) {
                throw new Error('Rate limit exceeded for this phone number');
            }
            
            // Get message template
            const messageBody = this.buildMessage(templateName, templateData);
            
            let message;
            
            if (this.mockMode) {
                // Mock mode - simulate SMS sending
                message = {
                    sid: `SM${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
                    status: 'delivered',
                    to: this.formatPhoneNumber(phoneNumber),
                    from: this.phoneNumber || '+15551234567',
                    body: messageBody
                };
                console.log(`📱 MOCK SMS: ${message.body.substring(0, 50)}...`);
            } else {
                // Prepare SMS options
                const smsOptions = {
                    body: messageBody,
                    from: this.phoneNumber,
                    to: this.formatPhoneNumber(phoneNumber),
                    ...options
                };
                
                // Add delivery callback if webhook URL is provided
                if (options.trackDelivery) {
                    smsOptions.statusCallback = `${process.env.BASE_URL}/api/sms/delivery-status`;
                    smsOptions.provideFeedback = true;
                }
                
                // Send SMS via Twilio
                message = await this.client.messages.create(smsOptions);
            }
            
            // Log message details
            this.logMessage(phoneNumber, templateName, message.sid, messageBody);
            
            // Update rate limit tracker
            this.updateRateLimit(phoneNumber);
            
            console.log(`📱 SMS sent successfully: ${message.sid}`);
            
            return {
                success: true,
                messageId: message.sid,
                status: message.status,
                phoneNumber: phoneNumber,
                template: templateName,
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('📱 SMS sending failed:', error.message);
            
            // Log failed attempt
            this.logMessage(phoneNumber, templateName, null, null, error.message);
            
            return {
                success: false,
                error: error.message,
                phoneNumber: phoneNumber,
                template: templateName,
                timestamp: new Date().toISOString()
            };
        }
    }
    
    /**
     * Send bulk SMS notifications
     */
    async sendBulkSMS(recipients, templateName, templateData = {}, options = {}) {
        console.log(`📱 Sending bulk SMS to ${recipients.length} recipients`);
        
        const results = [];
        const batchSize = options.batchSize || 10;
        const delayBetweenBatches = options.delayMs || 1000;
        
        // Process recipients in batches to avoid rate limits
        for (let i = 0; i < recipients.length; i += batchSize) {
            const batch = recipients.slice(i, i + batchSize);
            
            // Send batch concurrently
            const batchPromises = batch.map(recipient => {
                const personalizedData = {
                    ...templateData,
                    ...recipient.data
                };
                return this.sendSMS(recipient.phoneNumber, templateName, personalizedData, options);
            });
            
            const batchResults = await Promise.allSettled(batchPromises);
            results.push(...batchResults.map(result => 
                result.status === 'fulfilled' ? result.value : { success: false, error: result.reason }
            ));
            
            // Delay between batches
            if (i + batchSize < recipients.length) {
                await this.delay(delayBetweenBatches);
            }
        }
        
        const successCount = results.filter(r => r.success).length;
        const failureCount = results.length - successCount;
        
        console.log(`📱 Bulk SMS completed: ${successCount} sent, ${failureCount} failed`);
        
        return {
            totalSent: successCount,
            totalFailed: failureCount,
            results: results
        };
    }
    
    /**
     * Send welcome SMS to new user
     */
    async sendWelcomeSMS(phoneNumber, userData) {
        const templateData = {
            firstName: userData.firstName,
            loginUrl: `${process.env.BASE_URL}/login`
        };
        
        return await this.sendSMS(phoneNumber, 'welcome', templateData, { trackDelivery: true });
    }
    
    /**
     * Send loan application confirmation
     */
    async sendLoanSubmissionSMS(phoneNumber, loanData) {
        const templateData = {
            loanId: loanData.id,
            amount: this.formatCurrency(loanData.amount)
        };
        
        return await this.sendSMS(phoneNumber, 'loanSubmitted', templateData, { trackDelivery: true });
    }
    
    /**
     * Send loan approval notification
     */
    async sendLoanApprovalSMS(phoneNumber, loanData) {
        const templateData = {
            loanId: loanData.id,
            amount: this.formatCurrency(loanData.amount),
            nextStepsUrl: `${process.env.BASE_URL}/loan/${loanData.id}/next-steps`
        };
        
        return await this.sendSMS(phoneNumber, 'loanApproved', templateData, { trackDelivery: true });
    }
    
    /**
     * Send payment reminder
     */
    async sendPaymentReminderSMS(phoneNumber, paymentData) {
        const templateData = {
            amount: this.formatCurrency(paymentData.amount),
            dueDate: this.formatDate(paymentData.dueDate),
            paymentUrl: `${process.env.BASE_URL}/payment/${paymentData.id}`
        };
        
        return await this.sendSMS(phoneNumber, 'paymentDue', templateData, { trackDelivery: true });
    }
    
    /**
     * Send MFA verification code
     */
    async sendMFACode(phoneNumber, code) {
        const templateData = {
            code: code
        };
        
        return await this.sendSMS(phoneNumber, 'mfaCode', templateData, { 
            trackDelivery: true,
            priority: 'high'
        });
    }
    
    /**
     * Send password reset code
     */
    async sendPasswordResetCode(phoneNumber, code) {
        const templateData = {
            code: code
        };
        
        return await this.sendSMS(phoneNumber, 'passwordReset', templateData, { 
            trackDelivery: true,
            priority: 'high'
        });
    }
    
    /**
     * Handle delivery status webhooks
     */
    async handleDeliveryStatus(req, res) {
        try {
            // Verify webhook signature
            const signature = req.headers['x-twilio-signature'];
            const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
            
            if (!twilio.validateRequest(this.authToken, signature, url, req.body)) {
                return res.status(403).send('Forbidden');
            }
            
            const { MessageSid, MessageStatus, To, ErrorCode, ErrorMessage } = req.body;
            
            // Update message status in database
            await this.updateMessageStatus(MessageSid, MessageStatus, ErrorCode, ErrorMessage);
            
            // Log delivery status
            console.log(`📱 Message ${MessageSid} status: ${MessageStatus}`);
            
            // Handle failed deliveries
            if (MessageStatus === 'failed' || MessageStatus === 'undelivered') {
                await this.handleFailedDelivery(MessageSid, To, ErrorCode, ErrorMessage);
            }
            
            res.status(200).send('OK');
            
        } catch (error) {
            console.error('📱 Webhook error:', error.message);
            res.status(500).send('Internal Server Error');
        }
    }
    
    /**
     * Get SMS analytics and statistics
     */
    async getAnalytics(startDate, endDate) {
        try {
            const messages = await this.client.messages.list({
                dateSentAfter: startDate,
                dateSentBefore: endDate,
                limit: 1000
            });
            
            const analytics = {
                totalMessages: messages.length,
                delivered: 0,
                failed: 0,
                pending: 0,
                costs: 0,
                byTemplate: {},
                deliveryRate: 0
            };
            
            messages.forEach(message => {
                // Count by status
                if (message.status === 'delivered') {
                    analytics.delivered++;
                } else if (message.status === 'failed' || message.status === 'undelivered') {
                    analytics.failed++;
                } else {
                    analytics.pending++;
                }
                
                // Calculate costs (estimate)
                analytics.costs += parseFloat(message.price || 0);
            });
            
            analytics.deliveryRate = analytics.totalMessages > 0 
                ? (analytics.delivered / analytics.totalMessages * 100).toFixed(2)
                : 0;
            
            return analytics;
            
        } catch (error) {
            console.error('📱 Analytics error:', error.message);
            throw error;
        }
    }
    
    /**
     * Validate phone number format
     */
    isValidPhoneNumber(phoneNumber) {
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;
        return phoneRegex.test(phoneNumber.replace(/[^\d+]/g, ''));
    }
    
    /**
     * Format phone number to E.164 format
     */
    formatPhoneNumber(phoneNumber) {
        // Remove all non-digit characters except +
        let cleaned = phoneNumber.replace(/[^\d+]/g, '');
        
        // Add country code if missing (assume US)
        if (!cleaned.startsWith('+')) {
            if (cleaned.length === 10) {
                cleaned = '+1' + cleaned;
            } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
                cleaned = '+' + cleaned;
            }
        }
        
        return cleaned;
    }
    
    /**
     * Build message from template
     */
    buildMessage(templateName, templateData) {
        const template = this.templates[templateName];
        if (!template) {
            throw new Error(`Unknown template: ${templateName}`);
        }
        
        let message = template;
        
        // Replace template variables
        Object.keys(templateData).forEach(key => {
            const placeholder = `{${key}}`;
            message = message.replace(new RegExp(placeholder, 'g'), templateData[key]);
        });
        
        return message;
    }
    
    /**
     * Check rate limits
     */
    checkRateLimit(phoneNumber) {
        const now = Date.now();
        const userKey = `user_${phoneNumber}`;
        const globalKey = 'global';
        
        // Check user rate limit
        if (this.rateLimitTracker.has(userKey)) {
            const userLimit = this.rateLimitTracker.get(userKey);
            if (now - userLimit.windowStart < this.rateLimits.perUser.timeWindow) {
                if (userLimit.count >= this.rateLimits.perUser.maxMessages) {
                    return false;
                }
            } else {
                // Reset window
                this.rateLimitTracker.set(userKey, {
                    count: 0,
                    windowStart: now
                });
            }
        } else {
            this.rateLimitTracker.set(userKey, {
                count: 0,
                windowStart: now
            });
        }
        
        // Check global rate limit
        if (this.rateLimitTracker.has(globalKey)) {
            const globalLimit = this.rateLimitTracker.get(globalKey);
            if (now - globalLimit.windowStart < this.rateLimits.global.timeWindow) {
                if (globalLimit.count >= this.rateLimits.global.maxMessages) {
                    return false;
                }
            } else {
                // Reset window
                this.rateLimitTracker.set(globalKey, {
                    count: 0,
                    windowStart: now
                });
            }
        } else {
            this.rateLimitTracker.set(globalKey, {
                count: 0,
                windowStart: now
            });
        }
        
        return true;
    }
    
    /**
     * Update rate limit counters
     */
    updateRateLimit(phoneNumber) {
        const userKey = `user_${phoneNumber}`;
        const globalKey = 'global';
        
        // Update user counter
        const userLimit = this.rateLimitTracker.get(userKey);
        userLimit.count++;
        
        // Update global counter
        const globalLimit = this.rateLimitTracker.get(globalKey);
        globalLimit.count++;
    }
    
    /**
     * Log message for tracking and analytics
     */
    logMessage(phoneNumber, template, messageId, body, error = null) {
        const logEntry = {
            phoneNumber: phoneNumber,
            template: template,
            messageId: messageId,
            body: body,
            error: error,
            timestamp: new Date().toISOString(),
            status: error ? 'failed' : 'sent'
        };
        
        // Store in message history (in production, this would go to database)
        if (!this.messageHistory.has(phoneNumber)) {
            this.messageHistory.set(phoneNumber, []);
        }
        this.messageHistory.get(phoneNumber).push(logEntry);
        
        // Keep only last 100 messages per phone number
        const history = this.messageHistory.get(phoneNumber);
        if (history.length > 100) {
            history.splice(0, history.length - 100);
        }
    }
    
    /**
     * Update message status (webhook handler)
     */
    async updateMessageStatus(messageId, status, errorCode, errorMessage) {
        // In production, update database record
        console.log(`📱 Message ${messageId} status updated: ${status}`);
        
        if (errorCode) {
            console.log(`📱 Error Code: ${errorCode}, Message: ${errorMessage}`);
        }
    }
    
    /**
     * Handle failed message delivery
     */
    async handleFailedDelivery(messageId, phoneNumber, errorCode, errorMessage) {
        console.log(`📱 Handling failed delivery for ${messageId}`);
        
        // Implement retry logic, alternative channels, or user notification
        // For example, send email if SMS fails
        
        // Log failure for analysis
        console.log(`📱 Failed delivery - Phone: ${phoneNumber}, Error: ${errorCode} - ${errorMessage}`);
    }
    
    /**
     * Format currency for display
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }
    
    /**
     * Format date for display
     */
    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
    }
    
    /**
     * Delay utility for rate limiting
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Get message history for a phone number
     */
    getMessageHistory(phoneNumber) {
        return this.messageHistory.get(phoneNumber) || [];
    }
    
    /**
     * Get rate limit status
     */
    getRateLimitStatus(phoneNumber) {
        const userKey = `user_${phoneNumber}`;
        const userLimit = this.rateLimitTracker.get(userKey);
        
        if (!userLimit) {
            return {
                remaining: this.rateLimits.perUser.maxMessages,
                resetTime: null
            };
        }
        
        const now = Date.now();
        const windowEnd = userLimit.windowStart + this.rateLimits.perUser.timeWindow;
        
        if (now > windowEnd) {
            return {
                remaining: this.rateLimits.perUser.maxMessages,
                resetTime: null
            };
        }
        
        return {
            remaining: Math.max(0, this.rateLimits.perUser.maxMessages - userLimit.count),
            resetTime: new Date(windowEnd).toISOString()
        };
    }
    
    /**
     * Start phone verification process
     */
    async verifyPhoneNumber(phoneNumber) {
        try {
            if (!this.isValidPhoneNumber(phoneNumber)) {
                throw new Error('Invalid phone number format');
            }
            
            // Generate 6-digit verification code
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            
            // Store verification code with expiration (10 minutes)
            this.verificationCodes.set(phoneNumber, {
                code: code,
                expires: Date.now() + 10 * 60 * 1000,
                attempts: 0
            });
            
            // Send verification SMS
            const result = await this.sendSMS(phoneNumber, 'mfaCode', { code });
            
            if (result.success) {
                return {
                    success: true,
                    code: this.mockMode ? code : undefined, // Only return code in mock mode
                    message: 'Verification code sent successfully'
                };
            } else {
                throw new Error('Failed to send verification code');
            }
            
        } catch (error) {
            console.error('📱 Phone verification failed:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Confirm phone verification
     */
    async confirmPhoneVerification(phoneNumber, code) {
        try {
            const verification = this.verificationCodes.get(phoneNumber);
            
            if (!verification) {
                return {
                    success: false,
                    error: 'No verification code found for this phone number'
                };
            }
            
            if (Date.now() > verification.expires) {
                this.verificationCodes.delete(phoneNumber);
                return {
                    success: false,
                    error: 'Verification code has expired'
                };
            }
            
            if (verification.attempts >= 3) {
                this.verificationCodes.delete(phoneNumber);
                return {
                    success: false,
                    error: 'Too many verification attempts'
                };
            }
            
            if (verification.code !== code) {
                verification.attempts++;
                return {
                    success: false,
                    error: 'Invalid verification code'
                };
            }
            
            // Verification successful
            this.verificationCodes.delete(phoneNumber);
            
            return {
                success: true,
                message: 'Phone number verified successfully'
            };
            
        } catch (error) {
            console.error('📱 Phone verification confirmation failed:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Schedule smart SMS delivery
     */
    async scheduleSmartSMS(phoneNumber, templateName, templateData, options = {}) {
        try {
            const {
                timezone = 'America/New_York',
                preferredTime = { start: 9, end: 21 },
                urgency = 'normal'
            } = options;
            
            let scheduledTime = new Date();
            
            // For high urgency, send immediately
            if (urgency === 'high') {
                return await this.sendSMS(phoneNumber, templateName, templateData);
            }
            
            // For normal/low urgency, schedule for optimal time
            const now = new Date();
            const currentHour = now.getHours();
            
            if (currentHour < preferredTime.start) {
                // Schedule for start of preferred time today
                scheduledTime.setHours(preferredTime.start, 0, 0, 0);
            } else if (currentHour >= preferredTime.end) {
                // Schedule for start of preferred time tomorrow
                scheduledTime.setDate(scheduledTime.getDate() + 1);
                scheduledTime.setHours(preferredTime.start, 0, 0, 0);
            }
            // else send now (within preferred time)
            
            if (this.mockMode) {
                // In mock mode, simulate scheduling
                console.log(`📱 MOCK SCHEDULED SMS for ${scheduledTime.toISOString()}`);
                return {
                    success: true,
                    scheduledTime: scheduledTime.toISOString(),
                    message: 'SMS scheduled successfully (mock mode)'
                };
            }
            
            // For real implementation, you would use a job queue like Bull or Agenda
            // For now, just send immediately
            const result = await this.sendSMS(phoneNumber, templateName, templateData);
            result.scheduledTime = scheduledTime.toISOString();
            
            return result;
            
        } catch (error) {
            console.error('📱 Smart SMS scheduling failed:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Get available templates
     */
    getAvailableTemplates() {
        return this.templates;
    }

    /**
     * Cleanup old rate limit data
     */
    cleanupRateLimitData() {
        const now = Date.now();
        const maxAge = Math.max(this.rateLimits.perUser.timeWindow, this.rateLimits.global.timeWindow);
        
        for (const [key, data] of this.rateLimitTracker.entries()) {
            if (now - data.windowStart > maxAge) {
                this.rateLimitTracker.delete(key);
            }
        }
    }
}

module.exports = TwilioSMSService;