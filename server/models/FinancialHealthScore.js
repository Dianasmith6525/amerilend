const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FinancialHealthScore = sequelize.define('FinancialHealthScore', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    score: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0,
            max: 100
        }
    },
    tier: {
        type: DataTypes.ENUM([
            'needs_improvement', 'fair', 'good', 'very_good', 'excellent'
        ]),
        allowNull: false
    },
    creditScoreFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    debtToIncomeFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    paymentHistoryFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    creditUtilizationFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    accountAgeFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    creditMixFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    recentInquiriesFactor: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00
    },
    improvement: {
        type: DataTypes.JSONB,
        defaultValue: {
            lastMonth: 0,
            last3Months: 0,
            trend: 'stable'
        }
    },
    recommendations: {
        type: DataTypes.JSONB,
        defaultValue: []
    },
    metadata: {
        type: DataTypes.JSONB,
        defaultValue: {}
    },
    calculatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'financial_health_scores',
    timestamps: true,
    indexes: [
        {
            fields: ['user_id']
        },
        {
            fields: ['score']
        },
        {
            fields: ['tier']
        },
        {
            fields: ['calculated_at']
        },
        {
            unique: false,
            fields: ['user_id', 'calculated_at']
        }
    ]
});

module.exports = FinancialHealthScore;