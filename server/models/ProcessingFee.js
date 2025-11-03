// AmeriLend Platform - Processing Fee Model
// Mandatory 20% processing fee that must be paid before loan disbursement

module.exports = (sequelize, DataTypes) => {
  const ProcessingFee = sequelize.define('ProcessingFee', {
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
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    loanAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      comment: 'Original approved loan amount'
    },
    feePercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 5.00,  // Changed from 20% to 5% (competitive market rate)
      comment: 'Processing fee percentage (uses tiered pricing by default)'
    },
    feeAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      comment: 'Calculated processing fee amount'
    },
    status: {
      type: DataTypes.ENUM(
        'pending',        // Fee created, payment not initiated
        'payment_initiated', // Payment process started
        'payment_processing', // Payment being processed
        'paid',           // Fee successfully paid
        'failed',         // Payment failed
        'refunded',       // Fee refunded (if loan cancelled)
        'waived'          // Fee waived by admin
      ),
      defaultValue: 'pending'
    },
    paymentMethod: {
      type: DataTypes.ENUM(
        'credit_card',
        'debit_card',
        'bank_transfer',
        'ach',
        'wire_transfer',
        'crypto',
        'authorize_net',
        'bitcoin',
        'ethereum',
        'usdt',
        'solana',
        'manual'
      ),
      allowNull: true
    },
    paymentTransactionId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'External payment processor transaction ID'
    },
    paymentProcessorResponse: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: 'Full response from payment processor'
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    paymentAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of payment attempts made'
    },
    maxPaymentAttempts: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      comment: 'Maximum allowed payment attempts'
    },
    lastPaymentAttempt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    paymentFailureReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // Cryptocurrency payment fields
    cryptoWalletAddress: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Cryptocurrency wallet address for payment'
    },
    cryptoTransactionHash: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Blockchain transaction hash'
    },
    cryptoNetwork: {
      type: DataTypes.ENUM('bitcoin', 'ethereum', 'bsc', 'polygon', 'solana', 'tron'),
      allowNull: true,
      comment: 'Blockchain network used for crypto payment'
    },
    cryptoAmount: {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: true,
      comment: 'Amount in cryptocurrency units'
    },
    cryptoRate: {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: true,
      comment: 'Exchange rate at time of payment (USD to crypto)'
    },
    cryptoConfirmations: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
      comment: 'Number of blockchain confirmations'
    },
    cryptoRequiredConfirmations: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 3,
      comment: 'Required confirmations for payment approval'
    },
    // Authorize.Net payment fields
    authorizeNetTransactionId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Authorize.Net transaction ID'
    },
    authorizeNetAuthCode: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Authorize.Net authorization code'
    },
    authorizeNetAvsResponse: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Authorize.Net AVS response code'
    },
    authorizeNetCvvResponse: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Authorize.Net CVV response code'
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: 'Processing fee must be paid by this date'
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: 'Application expires if fee not paid by this date'
    },
    remindersSent: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Number of payment reminders sent'
    },
    lastReminderSent: {
      type: DataTypes.DATE,
      allowNull: true
    },
    waivedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'Admin who waived the fee'
    },
    waivedReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    waivedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    refundTransactionId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    refundedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    refundReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Additional notes about the processing fee'
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      comment: 'Additional metadata for the processing fee'
    }
  }, {
    tableName: 'processing_fees',
    timestamps: true,
    indexes: [
      {
        fields: ['application_id'],
        unique: true,
        name: 'processing_fees_application_id_unique'
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payment_transaction_id']
      },
      {
        fields: ['due_date']
      },
      {
        fields: ['expires_at']
      },
      {
        fields: ['created_at']
      }
    ],
    hooks: {
      beforeCreate: (processingFee) => {
        // Calculate fee amount based on loan amount and percentage
        processingFee.feeAmount = (processingFee.loanAmount * processingFee.feePercentage / 100).toFixed(2);
        
        // Set due date (7 days from creation)
        if (!processingFee.dueDate) {
          processingFee.dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        }
        
        // Set expiration date (14 days from creation)
        if (!processingFee.expiresAt) {
          processingFee.expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
        }
      },
      
      beforeUpdate: (processingFee) => {
        // Recalculate fee amount if loan amount or percentage changed
        if (processingFee.changed('loanAmount') || processingFee.changed('feePercentage')) {
          processingFee.feeAmount = (processingFee.loanAmount * processingFee.feePercentage / 100).toFixed(2);
        }
        
        // Set paidAt when status changes to paid
        if (processingFee.changed('status') && processingFee.status === 'paid' && !processingFee.paidAt) {
          processingFee.paidAt = new Date();
        }
      }
    }
  });

  ProcessingFee.associate = function(models) {
    ProcessingFee.belongsTo(models.LoanApplication, {
      foreignKey: 'applicationId',
      as: 'application'
    });
    
    ProcessingFee.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
    
    ProcessingFee.belongsTo(models.User, {
      foreignKey: 'waivedBy',
      as: 'waivedByAdmin'
    });
  };

  // Static methods
  /**
   * Calculate tiered processing fee percentage based on loan amount
   * Tiered pricing attracts customers with competitive rates
   * @param {number} loanAmount - The approved loan amount
   * @returns {number} Fee percentage to apply
   */
  ProcessingFee.calculateTieredFeePercentage = function(loanAmount) {
    // Tiered pricing structure (competitive with industry standards)
    if (loanAmount <= 5000) {
      return 5.00;  // $1,000 - $5,000: 5%
    } else if (loanAmount <= 15000) {
      return 4.00;  // $5,001 - $15,000: 4%
    } else if (loanAmount <= 30000) {
      return 3.00;  // $15,001 - $30,000: 3%
    } else {
      return 2.00;  // $30,001+: 2%
    }
  };

  /**
   * Calculate promotional fee percentage for special cases
   * @param {boolean} isFirstTimeBorrower - Is this the customer's first loan?
   * @param {number} loanAmount - The approved loan amount
   * @returns {number} Promotional fee percentage
   */
  ProcessingFee.calculatePromotionalFee = function(isFirstTimeBorrower, loanAmount) {
    if (isFirstTimeBorrower) {
      return 1.00;  // First-time borrower promotion: 1%
    }
    return ProcessingFee.calculateTieredFeePercentage(loanAmount);
  };

  // Instance methods
  ProcessingFee.prototype.calculateFeeAmount = function() {
    return (this.loanAmount * this.feePercentage / 100).toFixed(2);
  };

  ProcessingFee.prototype.isExpired = function() {
    return new Date() > this.expiresAt;
  };

  ProcessingFee.prototype.isDue = function() {
    return new Date() > this.dueDate;
  };

  ProcessingFee.prototype.canAttemptPayment = function() {
    return this.paymentAttempts < this.maxPaymentAttempts && !this.isExpired();
  };

  ProcessingFee.prototype.getDaysUntilDue = function() {
    const now = new Date();
    const due = new Date(this.dueDate);
    const diffTime = due - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  ProcessingFee.prototype.getDaysUntilExpiry = function() {
    const now = new Date();
    const expiry = new Date(this.expiresAt);
    const diffTime = expiry - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Class methods
  ProcessingFee.findByApplicationId = function(applicationId) {
    return this.findOne({
      where: { applicationId },
      include: [
        { model: this.sequelize.models.LoanApplication, as: 'application' },
        { model: this.sequelize.models.User, as: 'user' }
      ]
    });
  };

  ProcessingFee.findDueFees = function() {
    return this.findAll({
      where: {
        status: ['pending', 'payment_initiated', 'failed'],
        dueDate: {
          [this.sequelize.Sequelize.Op.lte]: new Date()
        }
      },
      include: [
        { model: this.sequelize.models.LoanApplication, as: 'application' },
        { model: this.sequelize.models.User, as: 'user' }
      ]
    });
  };

  ProcessingFee.findExpiredFees = function() {
    return this.findAll({
      where: {
        status: ['pending', 'payment_initiated', 'failed'],
        expiresAt: {
          [this.sequelize.Sequelize.Op.lte]: new Date()
        }
      },
      include: [
        { model: this.sequelize.models.LoanApplication, as: 'application' },
        { model: this.sequelize.models.User, as: 'user' }
      ]
    });
  };

  return ProcessingFee;
};