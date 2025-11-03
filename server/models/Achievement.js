const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Achievement = sequelize.define('Achievement', {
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
    achievementId: {
        type: DataTypes.STRING,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    icon: {
        type: DataTypes.STRING
    },
    category: {
        type: DataTypes.ENUM([
            'credit', 'savings', 'debt', 'education', 
            'platform', 'referral', 'payments', 'challenges'
        ]),
        allowNull: false
    },
    points: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    badge: {
        type: DataTypes.ENUM(['bronze', 'silver', 'gold', 'platinum']),
        defaultValue: 'bronze'
    },
    earnedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    metadata: {
        type: DataTypes.JSONB,
        defaultValue: {}
    }
}, {
    tableName: 'achievements',
    timestamps: true,
    indexes: [
        {
            fields: ['user_id']
        },
        {
            fields: ['achievement_id']
        },
        {
            fields: ['category']
        },
        {
            fields: ['earned_at']
        },
        {
            unique: true,
            fields: ['userId', 'achievementId']
        }
    ]
});

module.exports = Achievement;