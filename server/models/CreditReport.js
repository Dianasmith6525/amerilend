module.exports = (sequelize, DataTypes) => {
  const CreditReport = sequelize.define('CreditReport', {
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
    reportProvider: {
      type: DataTypes.ENUM('experian', 'equifax', 'transunion'),
      allowNull: false
    },
    creditScore: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 300,
        max: 850
      }
    },
    reportData: {
      type: DataTypes.JSONB,
      allowNull: false
    },
    totalAccounts: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    openAccounts: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    closedAccounts: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    totalBalance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    totalCreditLimit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    creditUtilization: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    derogatory: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    bankruptcies: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    foreclosures: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    collections: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    inquiries: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    oldestAccount: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    averageAccountAge: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    reportDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    tableName: 'credit_reports',
    indexes: [
      {
        fields: ['application_id']
      },
      {
        fields: ['credit_score']
      },
      {
        fields: ['report_provider']
      }
    ],
    hooks: {
      beforeCreate: (creditReport) => {
        // Set expiration date to 30 days from now
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + 30);
        creditReport.expiresAt = expirationDate;
      }
    }
  });

  return CreditReport;
};