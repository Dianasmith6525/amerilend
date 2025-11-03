module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 50]
      }
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 50]
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [8, 255]
      }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^\+?[\d\s\-\(\)]+$/
      }
    },
    ssn: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^\d{3}-?\d{2}-?\d{4}$/
      }
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: true,
        isBefore: new Date().toISOString().split('T')[0]
      }
    },
    address: {
      type: DataTypes.JSONB,
      allowNull: false,
      validate: {
        isValidAddress(value) {
          if (!value.street || !value.city || !value.state || !value.zipCode) {
            throw new Error('Address must include street, city, state, and zipCode');
          }
        }
      }
    },
    employmentStatus: {
      type: DataTypes.ENUM(['employed', 'self_employed', 'unemployed', 'retired', 'student']),
      allowNull: false
    },
    annualIncome: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    role: {
      type: DataTypes.ENUM(['user', 'admin', 'underwriter']),
      defaultValue: 'user'
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    phoneVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verificationToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    phoneVerificationCode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    phoneVerificationExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    verificationMethod: {
      type: DataTypes.ENUM(['email', 'phone', 'both']),
      defaultValue: 'email'
    },
    resetPasswordToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    resetPasswordExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    lastLogin: {
      type: DataTypes.DATE,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    // Security fields
    twoFactorEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    twoFactorSecret: {
      type: DataTypes.STRING,
      allowNull: true
    },
    tempTwoFactorSecret: {
      type: DataTypes.STRING,
      allowNull: true
    },
    backupCodes: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    identityVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    identityVerificationScore: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    securityLevel: {
      type: DataTypes.ENUM(['basic', 'enhanced', 'premium']),
      defaultValue: 'basic'
    },
    fraudScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    accountLocked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    lockoutExpires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    // Gamification fields
    gamificationPoints: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    gamificationTier: {
      type: DataTypes.ENUM(['bronze', 'silver', 'gold', 'platinum']),
      defaultValue: 'bronze'
    },
    achievements: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    referralCode: {
      type: DataTypes.STRING,
      unique: true
    },
    referrals: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    referredBy: {
      type: DataTypes.UUID,
      allowNull: true
    },
    financialHealthScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    lastScoreUpdate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    failedLoginAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    lastFailedLogin: {
      type: DataTypes.DATE,
      allowNull: true
    },
    knownDevices: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    },
    trustedLocations: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    }
  }, {
    tableName: 'users',
    indexes: [
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['ssn']
      },
      {
        fields: ['role']
      }
    ],
    hooks: {
      beforeCreate: async (user) => {
        // Encrypt SSN before storing
        if (user.ssn) {
          const bcrypt = require('bcryptjs');
          user.ssn = await bcrypt.hash(user.ssn, 12);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('ssn')) {
          const bcrypt = require('bcryptjs');
          user.ssn = await bcrypt.hash(user.ssn, 12);
        }
      }
    }
  });

  // Define associations
  User.associate = function(models) {
    // User has many bank accounts
    User.hasMany(models.BankAccount, {
      foreignKey: 'userId',
      as: 'bankAccounts'
    });

    // User has many transactions through bank accounts
    User.hasMany(models.Transaction, {
      through: models.BankAccount,
      foreignKey: 'userId',
      as: 'transactions'
    });

    // Existing associations
    if (models.LoanApplication) {
      User.hasMany(models.LoanApplication, {
        foreignKey: 'userId',
        as: 'loanApplications'
      });
    }

    if (models.Loan) {
      User.hasMany(models.Loan, {
        foreignKey: 'userId',
        as: 'loans'
      });
    }

    if (models.Document) {
      User.hasMany(models.Document, {
        foreignKey: 'userId',
        as: 'documents'
      });
    }

    if (models.CreditReport) {
      User.hasMany(models.CreditReport, {
        foreignKey: 'userId',
        as: 'creditReports'
      });
    }

    if (models.IncomeVerification) {
      User.hasMany(models.IncomeVerification, {
        foreignKey: 'userId',
        as: 'incomeVerifications'
      });
    }
  };

  // Instance methods for bank account management
  User.prototype.getPrimaryBankAccount = async function() {
    const { BankAccount } = require('./index');
    return await BankAccount.findPrimaryByUserId(this.id);
  };

  User.prototype.getTotalBankBalance = async function() {
    const { BankAccount } = require('./index');
    const accounts = await BankAccount.findByUserId(this.id);
    return accounts.reduce((total, account) => total + parseFloat(account.balance), 0);
  };

  User.prototype.createDefaultSavingsAccount = async function() {
    const { BankAccount } = require('./index');
    
    const existingAccounts = await BankAccount.findByUserId(this.id);
    if (existingAccounts.length > 0) {
      return existingAccounts.find(acc => acc.isPrimary) || existingAccounts[0];
    }

    return await BankAccount.create({
      userId: this.id,
      accountType: 'savings',
      bankName: 'AmeriLend Bank',
      accountHolderName: `${this.firstName} ${this.lastName}`,
      routingNumber: '123456789', // AmeriLend routing number
      balance: 0.00,
      isPrimary: true,
      interestRate: 0.0250, // 2.5% annual interest
      minimumBalance: 100.00,
      dailyWithdrawalLimit: 500.00
    });
  };

  return User;
};