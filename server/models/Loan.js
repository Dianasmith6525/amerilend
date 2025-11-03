module.exports = (sequelize, DataTypes) => {
  const Loan = sequelize.define('Loan', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    applicationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'loan_applications',
        key: 'id'
      }
    },
    loanNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    principalAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    interestRate: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: false
    },
    termMonths: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    monthlyPayment: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM(
        'active',
        'paid_off',
        'defaulted',
        'in_collections',
        'charged_off',
        'refinanced'
      ),
      defaultValue: 'active'
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    maturityDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    nextPaymentDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    currentBalance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    principalPaid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    interestPaid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    totalPaid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    paymentsRemaining: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    paymentsMade: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    lastPaymentDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    lastPaymentAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    daysLate: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    autopayEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    autopayAccount: {
      type: DataTypes.JSONB,
      allowNull: true
    }
  }, {
    tableName: 'loans',
    indexes: [
      {
        unique: true,
        fields: ['loan_number']
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['application_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['next_payment_date']
      }
    ],
    hooks: {
      beforeCreate: (loan) => {
        // Generate loan number
        const timestamp = Date.now().toString();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        loan.loanNumber = `AL${timestamp.slice(-8)}${random}`;
      }
    }
  });

  return Loan;
};