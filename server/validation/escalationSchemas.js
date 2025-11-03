/**
 * AmeriLend Platform - Escalation Validation Schemas
 */

const Joi = require('joi');

const escalationSchemas = {
    'escalation.start': Joi.object({
        priority: Joi.string()
            .valid('P1', 'P2', 'P3', 'P4')
            .required(),
        description: Joi.string()
            .min(10)
            .max(500)
            .required(),
        category: Joi.string()
            .valid('system', 'security', 'payment', 'loan', 'customer', 'compliance')
            .required(),
        affectedSystem: Joi.string()
            .required(),
        customerImpact: Joi.string()
            .optional(),
        businessImpact: Joi.string()
            .optional()
    }),

    'escalation.update': Joi.object({
        status: Joi.string()
            .valid('active', 'investigating', 'resolving', 'resolved')
            .required(),
        notes: Joi.string()
            .min(10)
            .max(1000)
            .required(),
        resolution: Joi.string()
            .when('status', {
                is: 'resolved',
                then: Joi.required(),
                otherwise: Joi.optional()
            })
    }),

    'escalation.manual': Joi.object({
        reason: Joi.string()
            .min(10)
            .max(500)
            .required(),
        priority: Joi.string()
            .valid('P1', 'P2', 'P3', 'P4')
            .optional()
    }),

    'escalation.resolve': Joi.object({
        resolution: Joi.string()
            .min(10)
            .max(1000)
            .required(),
        notes: Joi.string()
            .min(10)
            .max(1000)
            .optional(),
        preventiveMeasures: Joi.string()
            .min(10)
            .max(1000)
            .optional()
    })
};

module.exports = escalationSchemas;