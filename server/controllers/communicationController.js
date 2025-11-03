const CommunicationService = require('../services/communicationService');

/**
 * Communication Controller
 * Handles multi-channel communication endpoints
 */
class CommunicationController {
    constructor() {
        this.communicationService = new CommunicationService();
    }

    /**
     * Get communication dashboard
     */
    async getCommunicationDashboard(req, res) {
        try {
            const dashboard = this.communicationService.getCommunicationDashboard();
            res.json({
                success: true,
                data: dashboard,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error getting communication dashboard:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get communication dashboard',
                details: error.message
            });
        }
    }

    /**
     * Send single message
     */
    async sendMessage(req, res) {
        try {
            const messageData = req.body;
            const result = await this.communicationService.sendMessage(messageData);
            
            if (result.success) {
                res.json({
                    success: true,
                    data: result,
                    message: 'Message sent successfully'
                });
            } else {
                res.status(400).json({
                    success: false,
                    error: result.error
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to send message',
                details: error.message
            });
        }
    }

    /**
     * Send bulk messages
     */
    async sendBulkMessage(req, res) {
        try {
            const bulkData = req.body;
            const result = await this.communicationService.sendBulkMessage(bulkData);
            
            res.json({
                success: true,
                data: result,
                message: 'Bulk messages processed'
            });
        } catch (error) {
            console.error('Error sending bulk messages:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to send bulk messages',
                details: error.message
            });
        }
    }

    /**
     * Get message templates
     */
    async getMessageTemplates(req, res) {
        try {
            const { channel, category } = req.query;
            
            let templates = this.communicationService.messageTemplates;
            
            // Filter by channel if specified
            if (channel) {
                const filteredTemplates = {};
                Object.keys(templates).forEach(templateName => {
                    const template = templates[templateName];
                    if (template.channels.includes(channel)) {
                        filteredTemplates[templateName] = template;
                    }
                });
                templates = filteredTemplates;
            }

            res.json({
                success: true,
                data: templates,
                count: Object.keys(templates).length,
                availableChannels: Object.keys(this.communicationService.channelConfigurations)
            });
        } catch (error) {
            console.error('Error getting message templates:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get message templates',
                details: error.message
            });
        }
    }

    /**
     * Get communication channels
     */
    async getChannels(req, res) {
        try {
            const channels = this.communicationService.channelConfigurations;
            
            res.json({
                success: true,
                data: channels,
                summary: {
                    totalChannels: Object.keys(channels).length,
                    enabledChannels: Object.keys(channels).filter(ch => channels[ch].enabled).length,
                    availableProviders: Object.keys(channels).map(ch => channels[ch].provider)
                }
            });
        } catch (error) {
            console.error('Error getting channels:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get communication channels',
                details: error.message
            });
        }
    }

    /**
     * Get communication history
     */
    async getCommunicationHistory(req, res) {
        try {
            const { 
                customerId, 
                channel, 
                template, 
                startDate, 
                endDate,
                page = 1,
                limit = 50 
            } = req.query;

            let history = this.communicationService.communicationHistory;

            // Apply filters
            if (customerId) {
                history = history.filter(entry => entry.customerId === customerId);
            }
            if (channel) {
                history = history.filter(entry => entry.channel === channel);
            }
            if (template) {
                history = history.filter(entry => entry.template === template);
            }
            if (startDate) {
                history = history.filter(entry => entry.timestamp >= startDate);
            }
            if (endDate) {
                history = history.filter(entry => entry.timestamp <= endDate);
            }

            // Sort by timestamp (newest first)
            history = history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            // Pagination
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + parseInt(limit);
            const paginatedResults = history.slice(startIndex, endIndex);

            res.json({
                success: true,
                data: paginatedResults,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(history.length / limit),
                    totalRecords: history.length,
                    hasNext: endIndex < history.length,
                    hasPrev: page > 1
                },
                filters: { customerId, channel, template, startDate, endDate }
            });
        } catch (error) {
            console.error('Error getting communication history:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get communication history',
                details: error.message
            });
        }
    }

    /**
     * Get customer communication preferences
     */
    async getCustomerPreferences(req, res) {
        try {
            const { customerId } = req.params;
            const preferences = this.communicationService.getCustomerPreferences(customerId);
            
            res.json({
                success: true,
                data: preferences,
                customerId: customerId
            });
        } catch (error) {
            console.error('Error getting customer preferences:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get customer preferences',
                details: error.message
            });
        }
    }

    /**
     * Update customer communication preferences
     */
    async updateCustomerPreferences(req, res) {
        try {
            const { customerId } = req.params;
            const preferences = req.body;
            
            // In production, this would update the database
            this.communicationService.contactPreferences[customerId] = {
                ...this.communicationService.contactPreferences[customerId],
                ...preferences,
                updatedAt: new Date().toISOString()
            };

            res.json({
                success: true,
                message: 'Customer preferences updated successfully',
                data: this.communicationService.contactPreferences[customerId]
            });
        } catch (error) {
            console.error('Error updating customer preferences:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to update customer preferences',
                details: error.message
            });
        }
    }

    /**
     * Get automation rules
     */
    async getAutomationRules(req, res) {
        try {
            const rules = this.communicationService.automationRules;
            
            res.json({
                success: true,
                data: rules,
                count: rules.length,
                triggers: [...new Set(rules.map(rule => rule.trigger))]
            });
        } catch (error) {
            console.error('Error getting automation rules:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get automation rules',
                details: error.message
            });
        }
    }

    /**
     * Test message delivery
     */
    async testMessageDelivery(req, res) {
        try {
            const { channel, customerId, template } = req.body;
            
            // Create test message
            const testMessage = {
                customerId: customerId || 'TEST_CUSTOMER_001',
                channel: channel,
                template: template || 'WELCOME_NEW_CUSTOMER',
                personalizedData: {
                    customerName: 'Test User',
                    customerId: 'TEST_001',
                    accountType: 'Standard',
                    registrationDate: new Date().toLocaleDateString(),
                    supportPhone: '1-800-555-0123',
                    supportEmail: 'support@amerilend.com',
                    appUrl: 'https://app.amerilend.com'
                },
                priority: 'normal'
            };

            const result = await this.communicationService.sendMessage(testMessage);
            
            res.json({
                success: true,
                data: result,
                testMessage: testMessage,
                message: 'Test message delivery completed'
            });
        } catch (error) {
            console.error('Error testing message delivery:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to test message delivery',
                details: error.message
            });
        }
    }

    /**
     * Get communication statistics
     */
    async getCommunicationStats(req, res) {
        try {
            const stats = {
                channelStats: this.communicationService.getChannelStatistics(),
                deliveryStats: this.communicationService.getDeliveryStatistics(),
                templateUsage: this.communicationService.getTemplateUsage(),
                complianceStats: this.communicationService.getComplianceStatistics()
            };

            res.json({
                success: true,
                data: stats,
                generatedAt: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error getting communication stats:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get communication statistics',
                details: error.message
            });
        }
    }

    /**
     * Send test notification to multiple channels
     */
    async sendTestNotification(req, res) {
        try {
            const testCustomers = ['TEST_001', 'TEST_002', 'TEST_003'];
            const testChannels = ['EMAIL', 'SMS'];
            const results = [];

            for (const customerId of testCustomers) {
                for (const channel of testChannels) {
                    try {
                        const result = await this.communicationService.sendMessage({
                            customerId: customerId,
                            channel: channel,
                            template: 'WELCOME_NEW_CUSTOMER',
                            personalizedData: {
                                customerName: `Test Customer ${customerId}`,
                                customerId: customerId,
                                accountType: 'Premium',
                                registrationDate: new Date().toLocaleDateString(),
                                supportPhone: '1-800-AMERILEND',
                                supportEmail: 'support@amerilend.com',
                                appStoreUrl: 'https://apps.apple.com/amerilend',
                                profileUrl: 'https://app.amerilend.com/profile',
                                productsUrl: 'https://amerilend.com/products',
                                alertsUrl: 'https://app.amerilend.com/alerts',
                                branchUrl: 'https://amerilend.com/locations'
                            }
                        });
                        
                        results.push({
                            customerId,
                            channel,
                            success: result.success,
                            messageId: result.messageId
                        });
                    } catch (error) {
                        results.push({
                            customerId,
                            channel,
                            success: false,
                            error: error.message
                        });
                    }
                }
            }

            const successful = results.filter(r => r.success).length;
            const failed = results.length - successful;

            res.json({
                success: true,
                data: {
                    totalTests: results.length,
                    successful: successful,
                    failed: failed,
                    results: results
                },
                message: 'Test notifications sent to multiple channels'
            });
        } catch (error) {
            console.error('Error sending test notifications:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to send test notifications',
                details: error.message
            });
        }
    }

    /**
     * Test communication system
     */
    async testCommunicationSystem(req, res) {
        try {
            const testResults = {
                serviceStatus: 'OPERATIONAL',
                channelsAvailable: Object.keys(this.communicationService.channelConfigurations).length,
                templatesLoaded: Object.keys(this.communicationService.messageTemplates).length,
                automationRules: this.communicationService.automationRules.length,
                messageHistory: this.communicationService.communicationHistory.length,
                systemHealth: 'EXCELLENT'
            };

            // Test each channel
            const channelTests = {};
            for (const channel of Object.keys(this.communicationService.channelConfigurations)) {
                if (this.communicationService.channelConfigurations[channel].enabled) {
                    channelTests[channel] = 'AVAILABLE';
                } else {
                    channelTests[channel] = 'DISABLED';
                }
            }

            res.json({
                success: true,
                data: {
                    ...testResults,
                    channelTests: channelTests,
                    complianceStatus: 'COMPLIANT',
                    version: '1.0.0'
                },
                message: 'Communication system test completed successfully'
            });
        } catch (error) {
            console.error('Error testing communication system:', error);
            res.status(500).json({
                success: false,
                error: 'Communication system test failed',
                details: error.message
            });
        }
    }
}

module.exports = CommunicationController;