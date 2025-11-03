const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SecurityLog = sequelize.define('SecurityLog', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    eventType: {
      type: DataTypes.ENUM(
        'LOGIN_ATTEMPT',
        'LOGIN_SUCCESS', 
        'LOGIN_FAILED',
        'TWO_FACTOR_ENABLED',
        'TWO_FACTOR_DISABLED',
        'TWO_FACTOR_VERIFY_FAILED',
        'FRAUD_ASSESSMENT',
        'IDENTITY_VERIFICATION',
        'IDENTITY_VERIFICATION_ERROR',
        'ACCOUNT_LOCKED',
        'ACCOUNT_UNLOCKED',
        'PASSWORD_CHANGED',
        'SUSPICIOUS_ACTIVITY',
        'DEVICE_REGISTERED',
        'LOCATION_ANOMALY',
        'TRANSACTION_BLOCKED'
      ),
      allowNull: false
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    riskScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
        max: 100
      }
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'security_logs',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['event_type']
      },
      {
        fields: ['timestamp']
      },
      {
        fields: ['ip_address']
      }
    ]
  });

  return SecurityLog;
};