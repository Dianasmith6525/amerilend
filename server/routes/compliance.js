const express = require('express');
const ComplianceController = require('../controllers/complianceController');

const router = express.Router();
const complianceController = new ComplianceController();

/**
 * Compliance Management API Routes
 */

// Dashboard and Overview
router.get('/dashboard', (req, res) => complianceController.getComplianceDashboard(req, res));
router.get('/health-check', (req, res) => complianceController.performHealthCheck(req, res));

// Audit Trail Management
router.post('/audit/log', (req, res) => complianceController.logAuditEvent(req, res));
router.get('/audit/trail', (req, res) => complianceController.getAuditTrail(req, res));
router.get('/audit/export', (req, res) => complianceController.exportAuditTrail(req, res));

// Compliance Alerts
router.get('/alerts', (req, res) => complianceController.getComplianceAlerts(req, res));
router.put('/alerts/:alertId/acknowledge', (req, res) => complianceController.acknowledgeAlert(req, res));

// Regulatory Reporting
router.get('/reports/:reportType', (req, res) => complianceController.generateRegulatoryReport(req, res));
router.get('/reporting/schedule', (req, res) => complianceController.getReportingSchedule(req, res));

// Compliance Frameworks
router.get('/frameworks', (req, res) => complianceController.getComplianceFrameworks(req, res));

// Document Retention
router.get('/retention/policies', (req, res) => complianceController.getDocumentRetentionPolicies(req, res));

// System Testing
router.get('/test', (req, res) => complianceController.testComplianceSystem(req, res));

module.exports = router;