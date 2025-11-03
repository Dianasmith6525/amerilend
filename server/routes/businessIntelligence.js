const express = require('express');
const BusinessIntelligenceController = require('../controllers/businessIntelligenceController');

const router = express.Router();
const biController = new BusinessIntelligenceController();

/**
 * Business Intelligence API Routes
 */

// Executive Dashboard
router.get('/dashboard/executive', (req, res) => biController.getExecutiveDashboard(req, res));

// KPI Metrics
router.get('/kpis', (req, res) => biController.getKPIMetrics(req, res));
router.get('/kpis/:category', (req, res) => biController.getKPIMetrics(req, res));

// Analytics
router.get('/trends', (req, res) => biController.getTrendAnalysis(req, res));
router.get('/predictions', (req, res) => biController.getPredictiveAnalytics(req, res));

// Alerts and Recommendations
router.get('/alerts', (req, res) => biController.getAlerts(req, res));
router.get('/recommendations', (req, res) => biController.getRecommendations(req, res));

// Portfolio and Risk Analysis
router.get('/portfolio', (req, res) => biController.getPortfolioAnalysis(req, res));
router.get('/competitors', (req, res) => biController.getCompetitorAnalysis(req, res));
router.get('/risk', (req, res) => biController.getRiskAssessment(req, res));

// Reports
router.get('/reports/:type?', (req, res) => biController.generateReport(req, res));

// Real-time Data
router.get('/realtime', (req, res) => biController.getRealTimeMetrics(req, res));

// Export
router.get('/export', (req, res) => biController.exportDashboard(req, res));

// System Test
router.get('/test', (req, res) => biController.testBISystem(req, res));

module.exports = router;