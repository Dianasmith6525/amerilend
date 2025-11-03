module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define('Transaction', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    bankAccountId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'bank_accounts',
        key: 'id'
      }
    },
    type: {
      type: DataTypes.ENUM(
        'deposit',
        'withdrawal',
        'transfer_in',
        'transfer_out',
        'fee',
        'interest',
        'loan_payment',
        'loan_disbursement',
        'refund',
        'adjustment'
      ),
      allowNull: false
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: {
        min: 0.01
      }
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    balanceAfter: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    // For transfers and related transactions
    relatedAccountId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'bank_accounts',
        key: 'id'
      }
    },
    relatedTransactionId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'transactions',
        key: 'id'
      }
    },
    // For loan-related transactions
    loanId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'loans',
        key: 'id'
      }
    },
    // Transaction metadata
    reference: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'External reference number'
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'cancelled'),
      defaultValue: 'completed'
    },
    processedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    // For external processing
    externalTransactionId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'External payment processor transaction ID'
    },
    // Fee information
    fee: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.00
    },
    feeDescription: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // Location and method
    location: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Transaction location (ATM, Branch, Online, etc.)'
    },
    method: {
      type: DataTypes.ENUM('online', 'atm', 'branch', 'check', 'ach', 'wire', 'card'),
      allowNull: true
    },
    // Check information
    checkNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // Recurring transaction info
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    recurringId: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'ID linking recurring transactions'
    },
    // Categories for budgeting
    category: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Transaction category (Food, Gas, Bills, etc.)'
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Array of tags for transaction organization'
    },
    // Security and audit
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isReversed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    reversalTransactionId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'transactions',
        key: 'id'
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Internal notes for the transaction'
    }
  }, {
    tableName: 'transactions',
    timestamps: true,
    indexes: [
      {
        fields: ['bank_account_id']
      },
      {
        fields: ['type']
      },
      {
        fields: ['status']
      },
      {
        fields: ['processed_at']
      },
      {
        fields: ['bank_account_id', 'processed_at']
      },
      {
        fields: ['loan_id']
      },
      {
        fields: ['related_account_id']
      },
      {
        fields: ['external_transaction_id']
      },
      {
        fields: ['check_number']
      },
      {
        fields: ['recurring_id']
      }
    ],
    scopes: {
      recent: {
        order: [['processedAt', 'DESC']],
        limit: 50
      },
      byType: (type) => ({
        where: { type }
      }),
      byDateRange: (startDate, endDate) => ({
        where: {
          processedAt: {
            [sequelize.Sequelize.Op.between]: [startDate, endDate]
          }
        }
      }),
      completed: {
        where: { status: 'completed' }
      }
    }
  });

  // Define associations
  Transaction.associate = function(models) {
    // Transaction belongs to a bank account
    Transaction.belongsTo(models.BankAccount, {
      foreignKey: 'bankAccountId',
      as: 'bankAccount'
    });

    // Related account for transfers
    Transaction.belongsTo(models.BankAccount, {
      foreignKey: 'relatedAccountId',
      as: 'relatedAccount'
    });

    // Related to loans
    if (models.Loan) {
      Transaction.belongsTo(models.Loan, {
        foreignKey: 'loanId',
        as: 'loan'
      });
    }

    // Self-referencing for reversals and related transactions
    Transaction.belongsTo(Transaction, {
      foreignKey: 'relatedTransactionId',
      as: 'relatedTransaction'
    });

    Transaction.belongsTo(Transaction, {
      foreignKey: 'reversalTransactionId',
      as: 'reversalTransaction'
    });
  };

  // Instance methods
  Transaction.prototype.reverse = async function(reason = 'Transaction reversal') {
    if (this.isReversed) {
      throw new Error('Transaction is already reversed');
    }

    if (this.status !== 'completed') {
      throw new Error('Can only reverse completed transactions');
    }

    const bankAccount = await this.getBankAccount();
    if (!bankAccount) {
      throw new Error('Bank account not found');
    }

    const t = await sequelize.transaction();

    try {
      // Create reversal transaction
      const reversalAmount = parseFloat(this.amount);
      let newBalance;

      if (['deposit', 'transfer_in', 'interest', 'loan_disbursement'].includes(this.type)) {
        // Reverse by withdrawing
        newBalance = parseFloat(bankAccount.balance) - reversalAmount;
        if (newBalance < 0) {
          throw new Error('Insufficient funds to reverse transaction');
        }
      } else {
        // Reverse by depositing
        newBalance = parseFloat(bankAccount.balance) + reversalAmount;
      }

      // Update bank account balance
      bankAccount.balance = newBalance;
      await bankAccount.save({ transaction: t });

      // Create reversal transaction record
      const reversalTransaction = await Transaction.create({
        bankAccountId: this.bankAccountId,
        type: 'adjustment',
        amount: reversalAmount,
        description: `REVERSAL: ${reason} (Original: ${this.description})`,
        balanceAfter: newBalance,
        relatedTransactionId: this.id,
        reference: `REV-${this.id}`,
        status: 'completed'
      }, { transaction: t });

      // Mark original as reversed
      this.isReversed = true;
      this.reversalTransactionId = reversalTransaction.id;
      await this.save({ transaction: t });

      await t.commit();
      return reversalTransaction;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  };

  // Class methods
  Transaction.getAccountStatement = async function(bankAccountId, startDate, endDate) {
    const transactions = await this.findAll({
      where: {
        bankAccountId,
        processedAt: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        },
        status: 'completed'
      },
      order: [['processedAt', 'DESC']],
      include: [{
        model: sequelize.models.BankAccount,
        as: 'relatedAccount',
        attributes: ['accountNumber', 'bankName']
      }]
    });

    const summary = {
      startDate,
      endDate,
      openingBalance: 0,
      closingBalance: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalFees: 0,
      transactionCount: transactions.length,
      transactions
    };

    if (transactions.length > 0) {
      // Get opening balance (balance before first transaction)
      const firstTransaction = transactions[transactions.length - 1];
      const openingBalance = parseFloat(firstTransaction.balanceAfter) - parseFloat(firstTransaction.amount);
      
      summary.openingBalance = openingBalance;
      summary.closingBalance = parseFloat(transactions[0].balanceAfter);

      // Calculate totals
      transactions.forEach(txn => {
        const amount = parseFloat(txn.amount);
        const fee = parseFloat(txn.fee || 0);

        if (['deposit', 'transfer_in', 'interest', 'loan_disbursement', 'refund'].includes(txn.type)) {
          summary.totalDeposits += amount;
        } else if (['withdrawal', 'transfer_out', 'loan_payment'].includes(txn.type)) {
          summary.totalWithdrawals += amount;
        }

        summary.totalFees += fee;
      });
    }

    return summary;
  };

  Transaction.getMonthlyStatement = function(bankAccountId, year, month) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    return this.getAccountStatement(bankAccountId, startDate, endDate);
  };

  Transaction.getTransactionsByCategory = async function(bankAccountId, startDate, endDate) {
    const transactions = await this.findAll({
      where: {
        bankAccountId,
        processedAt: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        },
        status: 'completed',
        category: {
          [sequelize.Sequelize.Op.not]: null
        }
      },
      attributes: [
        'category',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      group: ['category'],
      order: [[sequelize.fn('SUM', sequelize.col('amount')), 'DESC']]
    });

    return transactions;
  };

  return Transaction;
};