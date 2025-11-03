const twilio = require('twilio');

class TwilioService {
    constructor() {
        this.accountSid = process.env.TWILIO_ACCOUNT_SID;
        this.authToken = process.env.TWILIO_AUTH_TOKEN;
        this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
        
        this.isConfigured = !!(this.accountSid && this.authToken && this.phoneNumber);
        
        if (this.isConfigured) {
            this.client = twilio(this.accountSid, this.authToken);
            console.log('✅ Twilio service initialized');
        } else {
            console.warn('⚠️ Twilio not configured - using mock mode');
            this.client = null;
        }
        
        // SMS templates
        this.templates = {
            applicationReceived: {
                template: "Hi {name}! Your AmeriLend loan application #{applicationId} has been received. We'll review it within 24 hours. Track status: {statusUrl}",
                category: "application"
            },
            applicationApproved: {
                template: "Great news {name}! Your loan application #{applicationId} for ${amount} has been approved! Next steps: {actionUrl}",
                category: "approval"
            },
            applicationDenied: {
                template: "Hi {name}, unfortunately your loan application #{applicationId} was not approved. You can apply again in 30 days or check our improvement tips: {tipsUrl}",
                category: "denial"
            },
            documentSigning: {
                template: "Hi {name}! Your loan documents are ready for signing. Complete the process here: {signingUrl}",
                category: "documents"
            },
            paymentReminder: {
                template: "Reminder: Your AmeriLend payment of ${amount} is due on {dueDate}. Pay now: {paymentUrl} or set up autopay to avoid late fees.",
                category: "payment"
            },
            paymentReceived: {
                template: "Thank you {name}! We received your payment of ${amount}. Your next payment is due {nextDue}. Account balance: ${balance}",
                category: "payment"
            },
            paymentOverdue: {
                template: "URGENT: Your AmeriLend payment of ${amount} is overdue. Please pay immediately to avoid additional fees: {paymentUrl}",
                category: "urgent"
            },
            loanDisbursed: {
                template: "Good news {name}! Your loan funds of ${amount} have been disbursed to your account. First payment due: {firstPayment}",
                category: "disbursement"
            },
            loanCompleted: {
                template: "Congratulations {name}! You've successfully paid off your AmeriLend loan. Thank you for being a valued customer! Apply again anytime: {applyUrl}",
                category: "completion"
            },
            securityAlert: {
                template: "AmeriLend Security Alert: {alertType} detected on your account. If this wasn't you, contact us immediately: {supportUrl}",
                category: "security"
            },
            twoFactorCode: {
                template: "Your AmeriLend verification code is: {code}. This code expires in 10 minutes. Never share this code with anyone.",
                category: "security"
            },
            accountLocked: {
                template: "Your AmeriLend account has been temporarily locked for security. To unlock: {unlockUrl} or call support: {supportPhone}",
                category: "security"
            },
            welcomeMessage: {
                template: "Welcome to AmeriLend, {name}! Your account is ready. Manage loans, make payments, and track your financial health: {dashboardUrl}",
                category: "welcome"
            },
            promotionalOffer: {
                template: "Special offer for {name}! Pre-qualified for a ${amount} loan at {rate}% APR. Limited time offer - apply now: {offerUrl}",
                category: "marketing"
            }
        };
    }

    async sendSMS(to, templateName, variables = {}) {
        try {
            // Format phone number
            const formattedTo = this.formatPhoneNumber(to);
            
            // Get message template
            const template = this.templates[templateName];
            if (!template) {
                throw new Error(`SMS template '${templateName}' not found`);
            }

            // Replace variables in template
            const message = this.replacePlaceholders(template.template, variables);
            
            if (!this.isConfigured) {
                return this.sendMockSMS(formattedTo, message, template.category);
            }

            // Send SMS via Twilio
            const result = await this.client.messages.create({
                body: message,
                from: this.phoneNumber,
                to: formattedTo,
                statusCallback: `${process.env.BASE_URL || 'http://localhost:5000'}/api/integrations/twilio/webhook`
            });

            console.log(`📱 SMS sent to ${formattedTo}: ${templateName}`);
            
            return {
                success: true,
                messageId: result.sid,
                to: formattedTo,
                message: message,
                status: result.status,
                category: template.category,
                cost: this.estimateCost(message)
            };

        } catch (error) {
            console.error('SMS send failed:', error.message);
            return this.sendMockSMS(to, templateName, 'error');
        }
    }

    async sendBulkSMS(recipients, templateName, commonVariables = {}) {
        const results = [];
        const batchSize = 5; // Process in batches to avoid rate limits
        
        for (let i = 0; i < recipients.length; i += batchSize) {
            const batch = recipients.slice(i, i + batchSize);
            const batchPromises = batch.map(recipient => {
                const variables = { ...commonVariables, ...recipient.variables };
                return this.sendSMS(recipient.phone, templateName, variables);
            });
            
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
            
            // Rate limiting delay
            if (i + batchSize < recipients.length) {
                await this.delay(1000); // 1 second delay between batches
            }
        }
        
        return {
            total: recipients.length,
            successful: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length,
            results: results
        };
    }

    async sendApplicationStatusSMS(applicationData, status) {
        const variables = {
            name: applicationData.firstName,
            applicationId: applicationData.id,
            amount: applicationData.loanAmount?.toLocaleString(),
            statusUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/application-status/${applicationData.id}`,
            actionUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/loan-process/${applicationData.id}`,
            tipsUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/improvement-tips`
        };

        let templateName;
        switch (status) {
            case 'received':
                templateName = 'applicationReceived';
                break;
            case 'approved':
                templateName = 'applicationApproved';
                break;
            case 'denied':
                templateName = 'applicationDenied';
                break;
            default:
                throw new Error(`Unknown application status: ${status}`);
        }

        return await this.sendSMS(applicationData.phone, templateName, variables);
    }

    async sendPaymentReminder(loanData, daysUntilDue) {
        const urgency = daysUntilDue <= 0 ? 'paymentOverdue' : 'paymentReminder';
        
        const variables = {
            name: loanData.borrowerName,
            amount: loanData.paymentAmount?.toLocaleString(),
            dueDate: new Date(loanData.dueDate).toLocaleDateString(),
            paymentUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/make-payment/${loanData.id}`,
            balance: loanData.remainingBalance?.toLocaleString()
        };

        return await this.sendSMS(loanData.borrowerPhone, urgency, variables);
    }

    async sendSecurityAlert(userData, alertType, details = {}) {
        const variables = {
            name: userData.firstName,
            alertType: alertType,
            supportUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/support`,
            supportPhone: process.env.SUPPORT_PHONE || '1-800-AMERILEND'
        };

        let templateName = 'securityAlert';
        
        if (alertType === 'account_locked') {
            templateName = 'accountLocked';
            variables.unlockUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/unlock-account`;
        }

        return await this.sendSMS(userData.phone, templateName, variables);
    }

    async sendTwoFactorCode(phone, code) {
        return await this.sendSMS(phone, 'twoFactorCode', { code });
    }

    async sendDocumentSigningNotification(loanData, signingUrl) {
        const variables = {
            name: loanData.borrowerName,
            signingUrl: signingUrl
        };

        return await this.sendSMS(loanData.borrowerPhone, 'documentSigning', variables);
    }

    async sendWelcomeMessage(userData) {
        const variables = {
            name: userData.firstName,
            dashboardUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/dashboard`
        };

        return await this.sendSMS(userData.phone, 'welcomeMessage', variables);
    }

    async sendPromotionalOffer(userData, offerData) {
        const variables = {
            name: userData.firstName,
            amount: offerData.amount?.toLocaleString(),
            rate: offerData.rate,
            offerUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/pre-qualified-offer/${offerData.id}`
        };

        return await this.sendSMS(userData.phone, 'promotionalOffer', variables);
    }

    // Get SMS statistics for specified period
    async getSMSStatistics(days = 30) {
        try {
            if (!this.configured) {
                // Return mock statistics when not configured
                return {
                    totalMessages: 150,
                    delivered: 142,
                    failed: 5,
                    pending: 3,
                    deliveryRate: 94.7,
                    averageCost: 0.0075,
                    totalCost: 1.125,
                    period: `${days} days`,
                    mock: true
                };
            }

            // In production, this would query Twilio's API for actual statistics
            // const messages = await this.client.messages.list({
            //     dateSentAfter: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
            // });

            return {
                totalMessages: 0,
                delivered: 0,
                failed: 0,
                pending: 0,
                deliveryRate: 0,
                averageCost: 0,
                totalCost: 0,
                period: `${days} days`,
                configured: true
            };

        } catch (error) {
            console.error('❌ Failed to get SMS statistics:', error);
            throw error;
        }
    }

    // Webhook handling for delivery status
    async handleDeliveryStatus(messageId, status, errorCode = null) {
        try {
            console.log(`📱 SMS delivery update - Message: ${messageId}, Status: ${status}`);
            
            // Update database with delivery status
            // This would integrate with your message tracking system
            
            const statusData = {
                messageId,
                status,
                timestamp: new Date().toISOString(),
                errorCode
            };

            if (status === 'failed' || status === 'undelivered') {
                console.error(`❌ SMS delivery failed for ${messageId}: ${errorCode}`);
                // Handle failed delivery (retry, log, notify admin)
            }

            return statusData;
        } catch (error) {
            console.error('Failed to handle delivery status:', error.message);
            throw error;
        }
    }

    // Utility methods
    formatPhoneNumber(phone) {
        // Remove all non-digits
        const digits = phone.replace(/\D/g, '');
        
        // Add country code if missing (assume US)
        if (digits.length === 10) {
            return `+1${digits}`;
        } else if (digits.length === 11 && digits.startsWith('1')) {
            return `+${digits}`;
        }
        
        return phone; // Return as-is if already formatted
    }

    replacePlaceholders(template, variables) {
        return template.replace(/\{(\w+)\}/g, (match, key) => {
            return variables[key] !== undefined ? variables[key] : match;
        });
    }

    estimateCost(message) {
        // Estimate cost based on message length (Twilio pricing)
        const segments = Math.ceil(message.length / 160);
        return segments * 0.0075; // $0.0075 per segment (approximate)
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    sendMockSMS(to, message, category) {
        console.log(`📱 MOCK SMS to ${to}:`);
        console.log(`Category: ${category}`);
        console.log(`Message: ${message}`);
        console.log('---');
        
        return {
            success: true,
            messageId: `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            to: to,
            message: typeof message === 'string' ? message : JSON.stringify(message),
            status: 'delivered',
            category: category || 'mock',
            cost: 0,
            mock: true
        };
    }

    // Analytics and reporting
    async getMessageStats(dateRange = 30) {
        if (!this.isConfigured) {
            return this.getMockStats();
        }

        try {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - dateRange);

            const messages = await this.client.messages.list({
                dateSentAfter: startDate,
                limit: 1000
            });

            const stats = {
                total: messages.length,
                delivered: messages.filter(m => m.status === 'delivered').length,
                failed: messages.filter(m => m.status === 'failed').length,
                pending: messages.filter(m => m.status === 'queued' || m.status === 'sending').length,
                totalCost: messages.reduce((sum, m) => sum + parseFloat(m.price || 0), 0),
                byCategory: this.groupMessagesByCategory(messages)
            };

            return stats;
        } catch (error) {
            console.error('Failed to get message stats:', error.message);
            return this.getMockStats();
        }
    }

    getMockStats() {
        return {
            total: 150,
            delivered: 142,
            failed: 3,
            pending: 5,
            totalCost: 1.125,
            byCategory: {
                application: 45,
                payment: 38,
                security: 12,
                marketing: 20,
                other: 35
            },
            mock: true
        };
    }

    groupMessagesByCategory(messages) {
        // This would require storing category metadata with messages
        // For now, return a mock distribution
        return {
            application: Math.floor(messages.length * 0.3),
            payment: Math.floor(messages.length * 0.25),
            security: Math.floor(messages.length * 0.15),
            marketing: Math.floor(messages.length * 0.2),
            other: Math.floor(messages.length * 0.1)
        };
    }
}

// Export both the class and an instance for easy use
const twilioService = new TwilioService();

module.exports = {
    TwilioService,
    sendSMS: (to, templateName, variables) => twilioService.sendSMS(to, templateName, variables),
    sendBulkSMS: (recipients, templateName, variables) => twilioService.sendBulkSMS(recipients, templateName, variables),
    getSMSStatistics: (days) => twilioService.getSMSStatistics(days),
    handleDeliveryStatus: (req, res) => twilioService.handleDeliveryStatus(req, res),
    estimateCost: (recipients, templateName) => twilioService.estimateCost(recipients, templateName),
    default: twilioService
};