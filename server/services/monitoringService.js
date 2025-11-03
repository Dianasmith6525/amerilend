/**
 * AmeriLend Platform - Monitoring and Alerts Configuration
 * Sets up monitoring, alerts, and notification channels for the platform
 */

const express = require('express');
const router = express.Router();
const AlertManager = require('../utils/alertManager');
const MetricsCollector = require('../utils/metricsCollector');
const NotificationService = require('../services/notificationService');

class MonitoringSystem {
    constructor() {
        this.alertManager = new AlertManager();
        this.metricsCollector = new MetricsCollector();
        this.notificationService = new NotificationService();

        // Configure alert thresholds
        this.setupAlertThresholds();
        
        // Configure notification channels
        this.setupNotificationChannels();
        
        // Start metrics collection
        this.startMetricsCollection();
    }

    setupAlertThresholds() {
        // Critical (P1) Alerts
        this.alertManager.addThreshold({
            name: 'server-cpu',
            metric: 'cpu_usage',
            threshold: 90,
            duration: '5m',
            priority: 'P1',
            action: this.handleP1Alert.bind(this)
        });

        this.alertManager.addThreshold({
            name: 'server-memory',
            metric: 'memory_usage',
            threshold: 90,
            duration: '5m',
            priority: 'P1',
            action: this.handleP1Alert.bind(this)
        });

        // High Priority (P2) Alerts
        this.alertManager.addThreshold({
            name: 'response-time',
            metric: 'response_time',
            threshold: 2000,
            duration: '10m',
            priority: 'P2',
            action: this.handleP2Alert.bind(this)
        });

        // Medium Priority (P3) Alerts
        this.alertManager.addThreshold({
            name: 'error-rate',
            metric: 'error_rate',
            threshold: 1,
            duration: '30m',
            priority: 'P3',
            action: this.handleP3Alert.bind(this)
        });
    }

    setupNotificationChannels() {
        // SMS notifications
        this.notificationService.addChannel('sms', {
            provider: 'twilio',
            config: {
                accountSid: process.env.TWILIO_ACCOUNT_SID,
                authToken: process.env.TWILIO_AUTH_TOKEN,
                fromNumber: process.env.TWILIO_PHONE_NUMBER
            }
        });

        // Email notifications
        this.notificationService.addChannel('email', {
            provider: 'sendgrid',
            config: {
                apiKey: process.env.SENDGRID_API_KEY,
                fromEmail: 'alerts@amerilend.com'
            }
        });

        // Slack notifications
        this.notificationService.addChannel('slack', {
            webhook: process.env.SLACK_WEBHOOK_URL,
            channels: {
                P1: '#critical-alerts',
                P2: '#high-priority',
                P3: '#alerts'
            }
        });
    }

    startMetricsCollection() {
        // System metrics
        this.metricsCollector.collect('cpu_usage', 60);
        this.metricsCollector.collect('memory_usage', 60);
        this.metricsCollector.collect('disk_usage', 300);
        
        // Application metrics
        this.metricsCollector.collect('response_time', 60);
        this.metricsCollector.collect('error_rate', 60);
        this.metricsCollector.collect('active_users', 300);
        
        // Business metrics
        this.metricsCollector.collect('loan_applications', 300);
        this.metricsCollector.collect('approval_rate', 3600);
        this.metricsCollector.collect('payment_success_rate', 300);
    }

    async handleP1Alert(alert) {
        try {
            // Send SMS to on-call team
            await this.notificationService.notify('sms', {
                to: this.getOnCallPhone(),
                message: `🚨 P1 ALERT: ${alert.name} - ${alert.value}% - Immediate action required`
            });

            // Send Slack notification
            await this.notificationService.notify('slack', {
                channel: 'P1',
                message: this.formatAlertMessage(alert)
            });

            // Send email to operations team
            await this.notificationService.notify('email', {
                to: 'ops@amerilend.com',
                subject: `🚨 P1 Alert: ${alert.name}`,
                body: this.formatAlertEmail(alert)
            });

            // Log alert
            console.log(`🚨 P1 Alert triggered: ${alert.name}`);
        } catch (error) {
            console.error('Failed to handle P1 alert:', error);
        }
    }

    async handleP2Alert(alert) {
        try {
            // Send SMS to on-call team
            await this.notificationService.notify('sms', {
                to: this.getOnCallPhone(),
                message: `⚠️ P2 ALERT: ${alert.name} - ${alert.value}% - Action required within 30min`
            });

            // Send Slack notification
            await this.notificationService.notify('slack', {
                channel: 'P2',
                message: this.formatAlertMessage(alert)
            });

            // Log alert
            console.log(`⚠️ P2 Alert triggered: ${alert.name}`);
        } catch (error) {
            console.error('Failed to handle P2 alert:', error);
        }
    }

    async handleP3Alert(alert) {
        try {
            // Send Slack notification
            await this.notificationService.notify('slack', {
                channel: 'P3',
                message: this.formatAlertMessage(alert)
            });

            // Log alert
            console.log(`ℹ️ P3 Alert triggered: ${alert.name}`);
        } catch (error) {
            console.error('Failed to handle P3 alert:', error);
        }
    }

    formatAlertMessage(alert) {
        return {
            blocks: [
                {
                    type: 'header',
                    text: {
                        type: 'plain_text',
                        text: `${alert.priority} Alert: ${alert.name}`,
                        emoji: true
                    }
                },
                {
                    type: 'section',
                    fields: [
                        {
                            type: 'mrkdwn',
                            text: `*Metric:* ${alert.metric}`
                        },
                        {
                            type: 'mrkdwn',
                            text: `*Value:* ${alert.value}`
                        },
                        {
                            type: 'mrkdwn',
                            text: `*Threshold:* ${alert.threshold}`
                        },
                        {
                            type: 'mrkdwn',
                            text: `*Duration:* ${alert.duration}`
                        }
                    ]
                },
                {
                    type: 'section',
                    text: {
                        type: 'mrkdwn',
                        text: `<!here> Please investigate and respond according to the runbook.`
                    }
                }
            ]
        };
    }

    formatAlertEmail(alert) {
        return `
            <h1>${alert.priority} Alert: ${alert.name}</h1>
            <p>A critical alert has been triggered:</p>
            <ul>
                <li><strong>Metric:</strong> ${alert.metric}</li>
                <li><strong>Value:</strong> ${alert.value}</li>
                <li><strong>Threshold:</strong> ${alert.threshold}</li>
                <li><strong>Duration:</strong> ${alert.duration}</li>
            </ul>
            <p>Please investigate immediately and follow the incident response procedures.</p>
            <p><a href="https://runbook.amerilend.com/alerts/${alert.name}">View Runbook</a></p>
        `;
    }

    getOnCallPhone() {
        // This should be replaced with actual on-call rotation system integration
        return process.env.ON_CALL_PHONE;
    }
}

module.exports = MonitoringSystem;