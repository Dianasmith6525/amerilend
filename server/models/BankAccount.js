module.exports = (sequelize, DataTypes) => {
  const BankAccount = sequelize.define('BankAccount', {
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
    accountType: {
      type: DataTypes.ENUM('checking', 'savings', 'money_market'),
      allowNull: false,
      defaultValue: 'savings'
    },
    accountNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        len: [10, 17]
      }
    },
    routingNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [9, 9],
        isNumeric: true
      }
    },
    bankName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    accountHolderName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    balance: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    // Account verification status
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'failed'),
      defaultValue: 'pending'
    },
    // For micro-deposit verification
    verificationAmount1: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true
    },
    verificationAmount2: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true
    },
    verificationAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    lastVerificationAttempt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    // Account metadata
    interestRate: {
      type: DataTypes.DECIMAL(5, 4),
      defaultValue: 0.0000,
      comment: 'Annual interest rate as decimal (e.g., 0.0250 for 2.5%)'
    },
    minimumBalance: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00
    },
    monthlyMaintenanceFee: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.00
    },
    // Transaction limits
    dailyWithdrawalLimit: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 500.00
    },
    monthlyTransactionLimit: {
      type: DataTypes.INTEGER,
      defaultValue: 6,
      comment: 'For savings accounts federal regulation limit'
    },
    // Security
    isLocked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    lockReason: {
      type: DataTypes.STRING,
      allowNull: true
    },
    lockedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    // External bank account linking
    externalBankId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'External bank API reference ID'
    },
    plaidAccountId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Plaid account ID for external accounts'
    }
  }, {
    tableName: 'bank_accounts',
    timestamps: true,
    paranoid: true, // Soft delete
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['account_number'],
        unique: true
      },
      {
        fields: ['user_id', 'is_primary']
      },
      {
        fields: ['verification_status']
      }
    ],
    hooks: {
      beforeCreate: async (bankAccount) => {
        // Generate account number if not provided
        if (!bankAccount.accountNumber) {
          bankAccount.accountNumber = await generateAccountNumber();
        }
        
        // Set as primary if this is the user's first account
        const existingAccounts = await BankAccount.count({
          where: { userId: bankAccount.userId }
        });
        if (existingAccounts === 0) {
          bankAccount.isPrimary = true;
        }
      },
      beforeUpdate: async (bankAccount) => {
        // Only one primary account per user
        if (bankAccount.isPrimary && bankAccount.changed('isPrimary')) {
          await BankAccount.update(
            { isPrimary: false },
            { 
              where: { 
                userId: bankAccount.userId,
                id: { [sequelize.Sequelize.Op.ne]: bankAccount.id }
              }
            }
          );
        }
      }
    }
  });

  // Generate unique account number
  async function generateAccountNumber() {
    let accountNumber;
    let exists = true;
    
    while (exists) {
      // Generate 12-digit account number
      accountNumber = '1000' + Math.random().toString().substring(2, 10);
      const existing = await BankAccount.findOne({
        where: { accountNumber }
      });
      exists = !!existing;
    }
    
    return accountNumber;
  }

  // Define associations
  BankAccount.associate = function(models) {
    // Bank account belongs to a user
    BankAccount.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });

    // Bank account has many transactions
    if (models.Transaction) {
      BankAccount.hasMany(models.Transaction, {
        foreignKey: 'bankAccountId',
        as: 'transactions'
      });
    }

    // Bank account has many loan payments
    if (models.LoanPayment) {
      BankAccount.hasMany(models.LoanPayment, {
        foreignKey: 'bankAccountId',
        as: 'loanPayments'
      });
    }
  };

  // Instance methods
  BankAccount.prototype.deposit = async function(amount, description = 'Deposit') {
    if (amount <= 0) {
      throw new Error('Deposit amount must be positive');
    }
    
    this.balance = parseFloat(this.balance) + parseFloat(amount);
    await this.save();
    
    // Create transaction record
    if (sequelize.models.Transaction) {
      await sequelize.models.Transaction.create({
        bankAccountId: this.id,
        type: 'deposit',
        amount: amount,
        description: description,
        balanceAfter: this.balance
      });
    }
    
    return this;
  };

  BankAccount.prototype.withdraw = async function(amount, description = 'Withdrawal') {
    if (amount <= 0) {
      throw new Error('Withdrawal amount must be positive');
    }
    
    if (parseFloat(amount) > parseFloat(this.balance)) {
      throw new Error('Insufficient funds');
    }
    
    // Check daily withdrawal limit
    if (parseFloat(amount) > parseFloat(this.dailyWithdrawalLimit)) {
      throw new Error(`Daily withdrawal limit of $${this.dailyWithdrawalLimit} exceeded`);
    }
    
    this.balance = parseFloat(this.balance) - parseFloat(amount);
    await this.save();
    
    // Create transaction record
    if (sequelize.models.Transaction) {
      await sequelize.models.Transaction.create({
        bankAccountId: this.id,
        type: 'withdrawal',
        amount: amount,
        description: description,
        balanceAfter: this.balance
      });
    }
    
    return this;
  };

  BankAccount.prototype.transfer = async function(toAccountId, amount, description = 'Transfer') {
    if (amount <= 0) {
      throw new Error('Transfer amount must be positive');
    }
    
    if (parseFloat(amount) > parseFloat(this.balance)) {
      throw new Error('Insufficient funds');
    }
    
    const toAccount = await BankAccount.findByPk(toAccountId);
    if (!toAccount) {
      throw new Error('Destination account not found');
    }
    
    // Start transaction
    const t = await sequelize.transaction();
    
    try {
      // Withdraw from source account
      this.balance = parseFloat(this.balance) - parseFloat(amount);
      await this.save({ transaction: t });
      
      // Deposit to destination account
      toAccount.balance = parseFloat(toAccount.balance) + parseFloat(amount);
      await toAccount.save({ transaction: t });
      
      // Create transaction records
      if (sequelize.models.Transaction) {
        await sequelize.models.Transaction.create({
          bankAccountId: this.id,
          type: 'transfer_out',
          amount: amount,
          description: `${description} to account ${toAccount.accountNumber}`,
          balanceAfter: this.balance,
          relatedAccountId: toAccountId
        }, { transaction: t });
        
        await sequelize.models.Transaction.create({
          bankAccountId: toAccountId,
          type: 'transfer_in',
          amount: amount,
          description: `${description} from account ${this.accountNumber}`,
          balanceAfter: toAccount.balance,
          relatedAccountId: this.id
        }, { transaction: t });
      }
      
      await t.commit();
      return { fromAccount: this, toAccount };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };

  BankAccount.prototype.calculateInterest = async function() {
    if (this.accountType === 'checking' || this.interestRate <= 0) {
      return 0;
    }
    
    const dailyRate = parseFloat(this.interestRate) / 365;
    const interest = parseFloat(this.balance) * dailyRate;
    
    return interest;
  };

  BankAccount.prototype.applyInterest = async function() {
    const interest = await this.calculateInterest();
    
    if (interest > 0) {
      await this.deposit(interest, 'Interest earned');
    }
    
    return interest;
  };

  // Class methods
  BankAccount.findByUserId = function(userId) {
    return this.findAll({
      where: { userId },
      order: [['isPrimary', 'DESC'], ['createdAt', 'ASC']]
    });
  };

  BankAccount.findPrimaryByUserId = function(userId) {
    return this.findOne({
      where: { userId, isPrimary: true }
    });
  };

  return BankAccount;
};