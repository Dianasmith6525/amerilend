const ComplianceService = require('../services/complianceService');

/**
 * Compliance Controller
 * Handles compliance monitoring, reporting, and audit endpoints
 */
class ComplianceController {
    constructor() {
        this.complianceService = new ComplianceService();
    }

    /**
     * Get compliance dashboard
     */
    async getComplianceDashboard(req, res) {
        try {
            const dashboard = this.complianceService.getComplianceDashboard();
            res.json({
                success: true,
                data: dashboard,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error getting compliance dashboard:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get compliance dashboard',
                details: error.message
            });
        }
    }

    /**
     * Log audit event
     */
    async logAuditEvent(req, res) {
        try {
            const eventData = req.body;
            
            // Add request metadata
            eventData.ipAddress = req.ip;
            eventData.userAgent = req.get('User-Agent');
            eventData.sessionId = req.session?.id;

            const auditId = this.complianceService.logAuditEvent(eventData);
            
            res.json({
                success: true,
                auditId: auditId,
                message: 'Audit event logged successfully'
            });
        } catch (error) {
            console.error('Error logging audit event:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to log audit event',
                details: error.message
            });
        }
    }

    /**
     * Get audit trail
     */
    async getAuditTrail(req, res) {
        try {
            const { 
                page = 1, 
                limit = 50, 
                category, 
                userId, 
                startDate, 
                endDate,
                riskLevel 
            } = req.query;

            let auditTrail = this.complianceService.auditTrail;

            // Apply filters
            if (category) {
                auditTrail = auditTrail.filter(entry => entry.category === category);
            }
            if (userId) {
                auditTrail = auditTrail.filter(entry => entry.userId === userId);
            }
            if (riskLevel) {
                auditTrail = auditTrail.filter(entry => entry.riskLevel === riskLevel);
            }
            if (startDate) {
                auditTrail = auditTrail.filter(entry => entry.timestamp >= startDate);
            }
            if (endDate) {
                auditTrail = auditTrail.filter(entry => entry.timestamp <= endDate);
            }

            // Pagination
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + parseInt(limit);
            const paginatedResults = auditTrail.slice(startIndex, endIndex);

            res.json({
                success: true,
                data: paginatedResults,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(auditTrail.length / limit),
                    totalRecords: auditTrail.length,
                    hasNext: endIndex < auditTrail.length,
                    hasPrev: page > 1
                },
                filters: { category, userId, startDate, endDate, riskLevel }
            });
        } catch (error) {
            console.error('Error getting audit trail:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get audit trail',
                details: error.message
            });
        }
    }

    /**
     * Get compliance alerts
     */
    async getComplianceAlerts(req, res) {
        try {
            const { status, severity, acknowledged } = req.query;
            
            let alerts = this.complianceService.complianceAlerts;

            // Apply filters
            if (status) {
                alerts = alerts.filter(alert => alert.status === status);
            }
            if (severity) {
                alerts = alerts.filter(alert => alert.severity === severity);
            }
            if (acknowledged !== undefined) {
                const isAcknowledged = acknowledged === 'true';
                alerts = alerts.filter(alert => alert.acknowledged === isAcknowledged);
            }

            res.json({
                success: true,
                data: alerts,
                count: alerts.length,
                summary: {
                    total: this.complianceService.complianceAlerts.length,
                    unacknowledged: this.complianceService.complianceAlerts.filter(a => !a.acknowledged).length,
                    critical: this.complianceService.complianceAlerts.filter(a => a.severity === 'CRITICAL').length,
                    high: this.complianceService.complianceAlerts.filter(a => a.severity === 'HIGH').length
                }
            });
        } catch (error) {
            console.error('Error getting compliance alerts:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get compliance alerts',
                details: error.message
            });
        }
    }

    /**
     * Acknowledge compliance alert
     */
    async acknowledgeAlert(req, res) {
        try {
            const { alertId } = req.params;
            const { acknowledgedBy, notes } = req.body;

            const alert = this.complianceService.complianceAlerts.find(a => a.id === alertId);
            if (!alert) {
                return res.status(404).json({
                    success: false,
                    error: 'Alert not found'
                });
            }

            alert.acknowledged = true;
            alert.acknowledgedBy = acknowledgedBy;
            alert.acknowledgedAt = new Date().toISOString();
            alert.acknowledgeNotes = notes;

            // Log audit event
            this.complianceService.logAuditEvent({
                category: 'COMPLIANCE_ACTIONS',
                action: 'ALERT_ACKNOWLEDGED',
                description: `Compliance alert ${alertId} acknowledged`,
                userId: acknowledgedBy,
                resourceId: alertId,
                resourceType: 'COMPLIANCE_ALERT',
                riskLevel: 'LOW'
            });

            res.json({
                success: true,
                message: 'Alert acknowledged successfully',
                alert: alert
            });
        } catch (error) {
            console.error('Error acknowledging alert:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to acknowledge alert',
                details: error.message
            });
        }
    }

    /**
     * Generate regulatory report
     */
    async generateRegulatoryReport(req, res) {
        try {
            const { reportType } = req.params;
            const { period, format = 'json' } = req.query;

            const report = await this.complianceService.generateRegulatoryReport(
                reportType.toUpperCase(), 
                period ? JSON.parse(period) : {}
            );

            // Log audit event
            this.complianceService.logAuditEvent({
                category: 'REGULATORY_REPORTS',
                action: 'REPORT_GENERATED',
                description: `${reportType} regulatory report generated`,
                userId: req.user?.id || 'SYSTEM',
                resourceType: 'REGULATORY_REPORT',
                riskLevel: 'MEDIUM'
            });

            if (format === 'pdf') {
                // In production, generate PDF
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', `attachment; filename=${reportType}-report.pdf`);
                res.send('PDF generation not implemented in demo');
            } else {
                res.json({
                    success: true,
                    data: report,
                    reportType: reportType,
                    generatedAt: new Date().toISOString()
                });
            }
        } catch (error) {
            console.error('Error generating regulatory report:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to generate regulatory report',
                details: error.message
            });
        }
    }

    /**
     * Get compliance framework status
     */
    async getComplianceFrameworks(req, res) {
        try {
            const frameworks = this.complianceService.complianceRequirements;
            
            res.json({
                success: true,
                data: frameworks,
                count: Object.keys(frameworks).length,
                lastUpdated: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error getting compliance frameworks:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get compliance frameworks',
                details: error.message
            });
        }
    }

    /**
     * Get document retention policies
     */
    async getDocumentRetentionPolicies(req, res) {
        try {
            const policies = this.complianceService.retentionPolicies;
            
            res.json({
                success: true,
                data: policies,
                count: Object.keys(policies).length
            });
        } catch (error) {
            console.error('Error getting retention policies:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get retention policies',
                details: error.message
            });
        }
    }

    /**
     * Perform compliance health check
     */
    async performHealthCheck(req, res) {
        try {
            const healthCheck = this.complianceService.performComplianceHealthCheck();
            
            // Log audit event
            this.complianceService.logAuditEvent({
                category: 'COMPLIANCE_ACTIONS',
                action: 'HEALTH_CHECK_PERFORMED',
                description: `Compliance health check performed - Score: ${healthCheck.score}%`,
                userId: req.user?.id || 'SYSTEM',
                riskLevel: healthCheck.score >= 90 ? 'LOW' : healthCheck.score >= 75 ? 'MEDIUM' : 'HIGH'
            });

            res.json({
                success: true,
                data: healthCheck,
                performedAt: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error performing health check:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to perform health check',
                details: error.message
            });
        }
    }

    /**
     * Get reporting schedule
     */
    async getReportingSchedule(req, res) {
        try {
            const schedule = this.complianceService.reportingSchedule;
            
            res.json({
                success: true,
                data: schedule,
                count: Object.keys(schedule).length
            });
        } catch (error) {
            console.error('Error getting reporting schedule:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get reporting schedule',
                details: error.message
            });
        }
    }

    /**
     * Export audit trail
     */
    async exportAuditTrail(req, res) {
        try {
            const { format = 'csv', startDate, endDate } = req.query;
            
            let auditData = this.complianceService.auditTrail;
            
            // Apply date filters
            if (startDate) {
                auditData = auditData.filter(entry => entry.timestamp >= startDate);
            }
            if (endDate) {
                auditData = auditData.filter(entry => entry.timestamp <= endDate);
            }

            if (format === 'csv') {
                const csv = this.convertAuditToCSV(auditData);
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename=audit-trail.csv');
                res.send(csv);
            } else {
                res.setHeader('Content-Type', 'application/json');
                res.setHeader('Content-Disposition', 'attachment; filename=audit-trail.json');
                res.json(auditData);
            }

            // Log audit event
            this.complianceService.logAuditEvent({
                category: 'COMPLIANCE_ACTIONS',
                action: 'AUDIT_TRAIL_EXPORTED',
                description: `Audit trail exported in ${format} format`,
                userId: req.user?.id || 'SYSTEM',
                riskLevel: 'MEDIUM'
            });
        } catch (error) {
            console.error('Error exporting audit trail:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to export audit trail',
                details: error.message
            });
        }
    }

    /**
     * Convert audit data to CSV
     */
    convertAuditToCSV(auditData) {
        const headers = [
            'ID', 'Timestamp', 'Category', 'Action', 'Description', 
            'User ID', 'IP Address', 'Risk Level', 'Outcome'
        ];
        
        const rows = [headers.join(',')];
        
        auditData.forEach(entry => {
            const row = [
                entry.id,
                entry.timestamp,
                entry.category,
                entry.action,
                `"${entry.description}"`,
                entry.userId,
                entry.ipAddress,
                entry.riskLevel,
                entry.outcome || 'SUCCESS'
            ];
            rows.push(row.join(','));
        });
        
        return rows.join('\n');
    }

    /**
     * Test compliance system
     */
    async testComplianceSystem(req, res) {
        try {
            // Generate test audit events
            const testEvents = [
                {
                    category: 'LOAN_PROCESSING',
                    action: 'LOAN_APPLICATION_SUBMITTED',
                    description: 'New loan application submitted for review',
                    userId: 'TEST_USER_001',
                    riskLevel: 'LOW'
                },
                {
                    category: 'USER_ACCESS',
                    action: 'USER_LOGIN',
                    description: 'User successfully logged into system',
                    userId: 'TEST_USER_002',
                    riskLevel: 'LOW'
                },
                {
                    category: 'DATA_MODIFICATION',
                    action: 'CREDIT_REPORT_ACCESSED',
                    description: 'Credit report accessed for loan evaluation',
                    userId: 'TEST_USER_003',
                    riskLevel: 'MEDIUM'
                }
            ];

            const auditIds = testEvents.map(event => 
                this.complianceService.logAuditEvent(event)
            );

            // Perform health check
            const healthCheck = this.complianceService.performComplianceHealthCheck();

            res.json({
                success: true,
                testResults: {
                    auditEventsCreated: auditIds.length,
                    auditIds: auditIds,
                    healthCheckScore: healthCheck.score,
                    complianceFrameworks: Object.keys(this.complianceService.complianceRequirements).length,
                    retentionPolicies: Object.keys(this.complianceService.retentionPolicies).length,
                    systemStatus: 'OPERATIONAL'
                },
                message: 'Compliance system test completed successfully'
            });
        } catch (error) {
            console.error('Error testing compliance system:', error);
            res.status(500).json({
                success: false,
                error: 'Compliance system test failed',
                details: error.message
            });
        }
    }
}

module.exports = ComplianceController;