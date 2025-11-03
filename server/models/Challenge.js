const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Challenge = sequelize.define('Challenge', {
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
    challengeId: {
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
    category: {
        type: DataTypes.ENUM([
            'weekly', 'monthly', 'seasonal', 'personalized',
            'credit', 'savings', 'debt', 'education', 'budget'
        ]),
        allowNull: false
    },
    difficulty: {
        type: DataTypes.ENUM(['easy', 'medium', 'hard']),
        defaultValue: 'medium'
    },
    points: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    duration: {
        type: DataTypes.INTEGER, // Duration in days
        allowNull: false
    },
    icon: {
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.ENUM(['active', 'completed', 'expired', 'abandoned']),
        defaultValue: 'active'
    },
    progress: {
        type: DataTypes.INTEGER,
        defaultValue: 0 // Progress percentage (0-100)
    },
    startedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    completedAt: {
        type: DataTypes.DATE
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: false
    },
    requirements: {
        type: DataTypes.JSONB,
        defaultValue: {}
    },
    progressData: {
        type: DataTypes.JSONB,
        defaultValue: {}
    },
    metadata: {
        type: DataTypes.JSONB,
        defaultValue: {}
    }
}, {
    tableName: 'challenges',
    timestamps: true,
    indexes: [
        {
            fields: ['user_id']
        },
        {
            fields: ['challenge_id']
        },
        {
            fields: ['status']
        },
        {
            fields: ['category']
        },
        {
            fields: ['expires_at']
        },
        {
            fields: ['started_at']
        }
    ]
});

module.exports = Challenge;