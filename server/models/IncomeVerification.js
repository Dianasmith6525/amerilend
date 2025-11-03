module.exports = (sequelize, DataTypes) => {
  const IncomeVerification = sequelize.define('IncomeVerification', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    applicationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'loan_applications',
        key: 'id'
      }
    },
    verificationMethod: {
      type: DataTypes.ENUM('plaid', 'payroll', 'tax_documents', 'bank_statements', 'manual'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'verified', 'failed', 'manual_review'),
      defaultValue: 'pending'
    },
    monthlyIncome: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    annualIncome: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    employerName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    jobTitle: {
      type: DataTypes.STRING,
      allowNull: true
    },
    employmentType: {
      type: DataTypes.ENUM('full_time', 'part_time', 'contract', 'self_employed'),
      allowNull: true
    },
    employmentStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    plaidAccountId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    plaidAccessToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    incomeData: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    confidenceScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
        max: 100
      }
    }
  }, {
    tableName: 'income_verifications',
    indexes: [
      {
        fields: ['application_id']
      },
      {
        fields: ['verification_method']
      },
      {
        fields: ['status']
      }
    ]
  });

  return IncomeVerification;
};