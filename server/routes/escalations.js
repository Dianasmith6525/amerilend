/**
 * AmeriLend Platform - Escalation Routes
 * API endpoints for managing incident escalations
 */

const express = require('express');
const router = express.Router();
const EscalationService = require('../services/escalationService');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { logActivity } = require('../utils/auditLogger');

const escalationService = new EscalationService();

/**
 * Start a new escalation
 * POST /api/escalations
 */
router.post('/', 
    authenticate,
    authorize(['support', 'admin', 'manager']),
    validate('escalation.start'),
    async (req, res) => {
        try {
            const result = await escalationService.startEscalation({
                ...req.body,
                initiator: req.user.email
            });

            await logActivity('escalation_created', {
                userId: req.user.id,
                escalationId: result.escalationId,
                details: req.body
            });

            res.json(result);
        } catch (error) {
            console.error('Failed to start escalation:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to start escalation'
            });
        }
    }
);

/**
 * Acknowledge an escalation
 * POST /api/escalations/:id/acknowledge
 */
router.post('/:id/acknowledge',
    authenticate,
    authorize(['support', 'admin', 'manager']),
    async (req, res) => {
        try {
            const result = await escalationService.acknowledgeEscalation(
                req.params.id,
                req.user.email
            );

            await logActivity('escalation_acknowledged', {
                userId: req.user.id,
                escalationId: req.params.id
            });

            res.json(result);
        } catch (error) {
            console.error('Failed to acknowledge escalation:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to acknowledge escalation'
            });
        }
    }
);

/**
 * Update escalation status
 * PUT /api/escalations/:id
 */
router.put('/:id',
    authenticate,
    authorize(['support', 'admin', 'manager']),
    validate('escalation.update'),
    async (req, res) => {
        try {
            const result = await escalationService.updateEscalation(
                req.params.id,
                {
                    ...req.body,
                    updater: req.user.email
                }
            );

            await logActivity('escalation_updated', {
                userId: req.user.id,
                escalationId: req.params.id,
                details: req.body
            });

            res.json(result);
        } catch (error) {
            console.error('Failed to update escalation:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to update escalation'
            });
        }
    }
);

/**
 * Manually escalate to next level
 * POST /api/escalations/:id/escalate
 */
router.post('/:id/escalate',
    authenticate,
    authorize(['admin', 'manager']),
    validate('escalation.manual'),
    async (req, res) => {
        try {
            const result = await escalationService.manualEscalate(
                req.params.id,
                req.body.reason,
                req.user.email
            );

            await logActivity('escalation_manual', {
                userId: req.user.id,
                escalationId: req.params.id,
                reason: req.body.reason
            });

            res.json(result);
        } catch (error) {
            console.error('Failed to manually escalate:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to manually escalate'
            });
        }
    }
);

/**
 * Close/resolve an escalation
 * POST /api/escalations/:id/resolve
 */
router.post('/:id/resolve',
    authenticate,
    authorize(['support', 'admin', 'manager']),
    validate('escalation.resolve'),
    async (req, res) => {
        try {
            const result = await escalationService.closeEscalation(
                req.params.id,
                {
                    ...req.body,
                    resolver: req.user.email
                }
            );

            await logActivity('escalation_resolved', {
                userId: req.user.id,
                escalationId: req.params.id,
                resolution: req.body.resolution
            });

            res.json(result);
        } catch (error) {
            console.error('Failed to resolve escalation:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to resolve escalation'
            });
        }
    }
);

/**
 * Get escalation details
 * GET /api/escalations/:id
 */
router.get('/:id',
    authenticate,
    authorize(['support', 'admin', 'manager']),
    async (req, res) => {
        try {
            const escalation = escalationService.activeEscalations.get(req.params.id);
            if (!escalation) {
                return res.status(404).json({
                    success: false,
                    error: 'Escalation not found'
                });
            }

            res.json({
                success: true,
                escalation
            });
        } catch (error) {
            console.error('Failed to get escalation:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get escalation'
            });
        }
    }
);

/**
 * List active escalations
 * GET /api/escalations
 */
router.get('/',
    authenticate,
    authorize(['support', 'admin', 'manager']),
    async (req, res) => {
        try {
            const escalations = Array.from(escalationService.activeEscalations.values());
            res.json({
                success: true,
                escalations
            });
        } catch (error) {
            console.error('Failed to list escalations:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to list escalations'
            });
        }
    }
);

module.exports = router;