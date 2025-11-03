/**
 * AmeriLend Platform - Escalation Management Service
 * Handles automated and manual escalations for incidents, support cases, and alerts
 */

const TwilioService = require('./twilio-sms');
const EmailService = require('./emailService');
const NotificationService = require('./notificationService');
const { logActivity } = require('../utils/auditLogger');

class EscalationService {
    constructor() {
        this.twilio = new TwilioService();
        this.email = new EmailService();
        this.notifications = new NotificationService();
        
        // Escalation levels and their corresponding teams
        this.escalationLevels = {
            L1: {
                name: 'Level 1 Support',
                team: 'Support Team',
                responseTime: '15 minutes',
                contacts: this.getL1Contacts()
            },
            L2: {
                name: 'Level 2 Operations',
                team: 'Operations Team',
                responseTime: '30 minutes',
                contacts: this.getL2Contacts()
            },
            L3: {
                name: 'Level 3 Management',
                team: 'Management Team',
                responseTime: '1 hour',
                contacts: this.getL3Contacts()
            },
            EMERGENCY: {
                name: 'Emergency Response',
                team: 'Executive Team',
                responseTime: 'Immediate',
                contacts: this.getEmergencyContacts()
            }
        };

        // Track active escalations
        this.activeEscalations = new Map();
        
        // Configure auto-escalation timers
        this.escalationTimers = {
            L1: 15 * 60 * 1000,  // 15 minutes
            L2: 30 * 60 * 1000,  // 30 minutes
            L3: 60 * 60 * 1000   // 1 hour
        };
    }

    /**
     * Start a new escalation process
     */
    async startEscalation(params) {
        const {
            incidentId,
            priority,
            description,
            category,
            affectedSystem,
            initiator
        } = params;

        try {
            // Create escalation record
            const escalation = {
                id: incidentId,
                startTime: new Date(),
                currentLevel: 'L1',
                priority,
                description,
                category,
                affectedSystem,
                initiator,
                status: 'active',
                timeline: [],
                acknowledgements: [],
                updates: []
            };

            // Log the escalation start
            this.logEscalationEvent(escalation.id, 'Started', {
                priority,
                description,
                initiator
            });

            // Store in active escalations
            this.activeEscalations.set(escalation.id, escalation);

            // Initial notifications
            await this.notifyTeam(escalation, 'L1');

            // Set auto-escalation timer
            this.setAutoEscalationTimer(escalation);

            return {
                success: true,
                escalationId: escalation.id,
                message: `Escalation started with ID: ${escalation.id}`
            };

        } catch (error) {
            console.error('Failed to start escalation:', error);
            throw error;
        }
    }

    /**
     * Handle acknowledgment of an escalation
     */
    async acknowledgeEscalation(escalationId, responder) {
        const escalation = this.activeEscalations.get(escalationId);
        if (!escalation) {
            throw new Error(`Escalation ${escalationId} not found`);
        }

        try {
            // Record acknowledgment
            const ack = {
                time: new Date(),
                responder,
                level: escalation.currentLevel
            };

            escalation.acknowledgements.push(ack);
            
            // Clear auto-escalation timer
            if (escalation.autoEscalateTimer) {
                clearTimeout(escalation.autoEscalateTimer);
            }

            // Log acknowledgment
            this.logEscalationEvent(escalationId, 'Acknowledged', {
                responder,
                level: escalation.currentLevel
            });

            // Notify team of acknowledgment
            await this.notifyTeamOfAcknowledgment(escalation, responder);

            return {
                success: true,
                message: `Escalation ${escalationId} acknowledged by ${responder}`
            };

        } catch (error) {
            console.error('Failed to acknowledge escalation:', error);
            throw error;
        }
    }

    /**
     * Update escalation status and notify relevant teams
     */
    async updateEscalation(escalationId, update) {
        const escalation = this.activeEscalations.get(escalationId);
        if (!escalation) {
            throw new Error(`Escalation ${escalationId} not found`);
        }

        try {
            const {
                status,
                notes,
                updater,
                resolution
            } = update;

            // Record update
            const escalationUpdate = {
                time: new Date(),
                status,
                notes,
                updater
            };

            escalation.updates.push(escalationUpdate);

            // If resolved, close the escalation
            if (status === 'resolved') {
                await this.closeEscalation(escalationId, {
                    resolver: updater,
                    resolution
                });
            }

            // Log update
            this.logEscalationEvent(escalationId, 'Updated', {
                status,
                updater,
                notes
            });

            // Notify team of update
            await this.notifyTeamOfUpdate(escalation, escalationUpdate);

            return {
                success: true,
                message: `Escalation ${escalationId} updated by ${updater}`
            };

        } catch (error) {
            console.error('Failed to update escalation:', error);
            throw error;
        }
    }

    /**
     * Manually escalate to next level
     */
    async manualEscalate(escalationId, reason, escalator) {
        const escalation = this.activeEscalations.get(escalationId);
        if (!escalation) {
            throw new Error(`Escalation ${escalationId} not found`);
        }

        try {
            const currentLevel = escalation.currentLevel;
            const nextLevel = this.getNextLevel(currentLevel);

            // Update escalation level
            escalation.currentLevel = nextLevel;
            escalation.timeline.push({
                time: new Date(),
                action: 'Manual Escalation',
                from: currentLevel,
                to: nextLevel,
                reason,
                escalator
            });

            // Log manual escalation
            this.logEscalationEvent(escalationId, 'Manually Escalated', {
                from: currentLevel,
                to: nextLevel,
                reason,
                escalator
            });

            // Notify teams
            await this.notifyTeam(escalation, nextLevel, {
                manualEscalation: true,
                reason,
                escalator
            });

            // Set new auto-escalation timer
            this.setAutoEscalationTimer(escalation);

            return {
                success: true,
                message: `Escalation ${escalationId} manually escalated to ${nextLevel}`
            };

        } catch (error) {
            console.error('Failed to manually escalate:', error);
            throw error;
        }
    }

    /**
     * Close an escalation
     */
    async closeEscalation(escalationId, params) {
        const escalation = this.activeEscalations.get(escalationId);
        if (!escalation) {
            throw new Error(`Escalation ${escalationId} not found`);
        }

        try {
            const {
                resolver,
                resolution,
                notes
            } = params;

            // Update escalation status
            escalation.status = 'resolved';
            escalation.resolvedBy = resolver;
            escalation.resolution = resolution;
            escalation.resolvedAt = new Date();
            escalation.resolutionNotes = notes;

            // Clear any pending timers
            if (escalation.autoEscalateTimer) {
                clearTimeout(escalation.autoEscalateTimer);
            }

            // Log resolution
            this.logEscalationEvent(escalationId, 'Resolved', {
                resolver,
                resolution,
                notes
            });

            // Notify teams of resolution
            await this.notifyTeamOfResolution(escalation);

            // Archive the escalation
            await this.archiveEscalation(escalation);

            // Remove from active escalations
            this.activeEscalations.delete(escalationId);

            return {
                success: true,
                message: `Escalation ${escalationId} resolved by ${resolver}`
            };

        } catch (error) {
            console.error('Failed to close escalation:', error);
            throw error;
        }
    }

    /**
     * Set auto-escalation timer
     */
    setAutoEscalationTimer(escalation) {
        if (escalation.autoEscalateTimer) {
            clearTimeout(escalation.autoEscalateTimer);
        }

        const timeout = this.escalationTimers[escalation.currentLevel];
        if (!timeout) return; // Don't set timer for highest level

        escalation.autoEscalateTimer = setTimeout(async () => {
            try {
                await this.autoEscalate(escalation.id);
            } catch (error) {
                console.error('Auto-escalation failed:', error);
            }
        }, timeout);
    }

    /**
     * Auto-escalate to next level
     */
    async autoEscalate(escalationId) {
        const escalation = this.activeEscalations.get(escalationId);
        if (!escalation) {
            throw new Error(`Escalation ${escalationId} not found`);
        }

        try {
            const currentLevel = escalation.currentLevel;
            const nextLevel = this.getNextLevel(currentLevel);

            // Update escalation level
            escalation.currentLevel = nextLevel;
            escalation.timeline.push({
                time: new Date(),
                action: 'Auto Escalation',
                from: currentLevel,
                to: nextLevel,
                reason: 'Response time exceeded'
            });

            // Log auto escalation
            this.logEscalationEvent(escalationId, 'Auto Escalated', {
                from: currentLevel,
                to: nextLevel
            });

            // Notify teams
            await this.notifyTeam(escalation, nextLevel, {
                autoEscalation: true
            });

            // Set new auto-escalation timer
            this.setAutoEscalationTimer(escalation);

        } catch (error) {
            console.error('Failed to auto-escalate:', error);
            throw error;
        }
    }

    /**
     * Get contacts for different levels
     */
    getL1Contacts() {
        return [
            {
                role: 'Support Lead',
                email: 'support.lead@amerilend.com',
                phone: process.env.SUPPORT_LEAD_PHONE,
                slack: 'U123456'
            },
            {
                role: 'Technical Support',
                email: 'tech.support@amerilend.com',
                phone: process.env.TECH_SUPPORT_PHONE,
                slack: 'U234567'
            }
        ];
    }

    getL2Contacts() {
        return [
            {
                role: 'Operations Manager',
                email: 'ops.manager@amerilend.com',
                phone: process.env.OPS_MANAGER_PHONE,
                slack: 'U345678'
            },
            {
                role: 'System Administrator',
                email: 'sysadmin@amerilend.com',
                phone: process.env.SYSADMIN_PHONE,
                slack: 'U456789'
            }
        ];
    }

    getL3Contacts() {
        return [
            {
                role: 'IT Director',
                email: 'it.director@amerilend.com',
                phone: process.env.IT_DIRECTOR_PHONE,
                slack: 'U567890'
            },
            {
                role: 'CTO',
                email: 'cto@amerilend.com',
                phone: process.env.CTO_PHONE,
                slack: 'U678901'
            }
        ];
    }

    getEmergencyContacts() {
        return [
            {
                role: 'CEO',
                email: 'ceo@amerilend.com',
                phone: process.env.CEO_PHONE,
                slack: 'U789012'
            },
            {
                role: 'Legal Counsel',
                email: 'legal@amerilend.com',
                phone: process.env.LEGAL_PHONE,
                slack: 'U890123'
            }
        ];
    }

    /**
     * Helper methods for notifications
     */
    async notifyTeam(escalation, level, options = {}) {
        const contacts = this.escalationLevels[level].contacts;
        const message = this.formatEscalationMessage(escalation, options);

        for (const contact of contacts) {
            // Send SMS
            await this.twilio.sendSMS(contact.phone, 'escalation', {
                escalationId: escalation.id,
                priority: escalation.priority,
                description: escalation.description,
                level: level
            });

            // Send email
            await this.email.sendEscalationEmail(
                contact.email,
                escalation,
                options
            );

            // Send Slack notification
            await this.notifications.sendToSlack(
                contact.slack,
                message
            );
        }
    }

    async notifyTeamOfAcknowledgment(escalation, responder) {
        const message = `Escalation ${escalation.id} acknowledged by ${responder}`;
        await this.notifications.broadcastUpdate(escalation.id, message);
    }

    async notifyTeamOfUpdate(escalation, update) {
        const message = `Escalation ${escalation.id} updated: ${update.notes}`;
        await this.notifications.broadcastUpdate(escalation.id, message);
    }

    async notifyTeamOfResolution(escalation) {
        const message = `Escalation ${escalation.id} resolved by ${escalation.resolvedBy}`;
        await this.notifications.broadcastUpdate(escalation.id, message);
    }

    /**
     * Helper methods
     */
    getNextLevel(currentLevel) {
        const levels = ['L1', 'L2', 'L3', 'EMERGENCY'];
        const currentIndex = levels.indexOf(currentLevel);
        return levels[currentIndex + 1] || currentLevel;
    }

    formatEscalationMessage(escalation, options) {
        const {
            manualEscalation,
            autoEscalation,
            reason,
            escalator
        } = options;

        let message = `🚨 Escalation Alert: ${escalation.id}\n`;
        message += `Priority: ${escalation.priority}\n`;
        message += `System: ${escalation.affectedSystem}\n`;
        message += `Description: ${escalation.description}\n\n`;

        if (manualEscalation) {
            message += `Manually escalated by ${escalator}\n`;
            message += `Reason: ${reason}\n`;
        } else if (autoEscalation) {
            message += 'Automatically escalated due to response time exceeded\n';
        }

        return message;
    }

    async archiveEscalation(escalation) {
        // Archive escalation record (implement storage logic)
        await logActivity('escalation_archive', {
            escalationId: escalation.id,
            resolution: escalation.resolution,
            timeline: escalation.timeline
        });
    }

    async logEscalationEvent(escalationId, event, details) {
        await logActivity('escalation_event', {
            escalationId,
            event,
            details,
            timestamp: new Date()
        });
    }
}

module.exports = EscalationService;