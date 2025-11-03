module.exports = (sequelize, DataTypes) => {
  const LoanApplication = sequelize.define('LoanApplication', {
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
    loanType: {
      type: DataTypes.ENUM(
        'personal', 
        'auto', 
        'home', 
        'business', 
        'student',
        'crypto_backed',
        'bitcoin_loan',
        'defi_yield',
        'nft_collateral',
        'stablecoin_loan',
        'web3_business'
      ),
      allowNull: false
    },
    requestedAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        min: 1000,
        max: 1000000
      }
    },
    loanPurpose: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM(
        'draft',
        'submitted',
        'under_review',
        'additional_info_required',
        'approved',
        'denied',
        'funded',
        'cancelled'
      ),
      defaultValue: 'draft'
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approvedAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    interestRate: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: true
    },
    termMonths: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 6,
        max: 360
      }
    },
    monthlyPayment: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    denialReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    creditScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 300,
        max: 850
      }
    },
    debtToIncomeRatio: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    collateralValue: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    collateralDescription: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // Web3 and Crypto-specific fields
    cryptoCollateralType: {
      type: DataTypes.ENUM(
        'bitcoin',
        'ethereum', 
        'stablecoin',
        'nft',
        'defi_tokens',
        'altcoins',
        'yield_farming',
        'staking_rewards'
      ),
      allowNull: true
    },
    walletAddress: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [26, 62] // Bitcoin and Ethereum address lengths
      }
    },
    cryptoCollateralValue: {
      type: DataTypes.DECIMAL(18, 8), // Higher precision for crypto
      allowNull: true
    },
    cryptoCollateralAmount: {
      type: DataTypes.DECIMAL(18, 8),
      allowNull: true
    },
    loanToValueRatio: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 100
      }
    },
    smartContractAddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    blockchainNetwork: {
      type: DataTypes.ENUM(
        'bitcoin',
        'ethereum',
        'binance_smart_chain',
        'polygon',
        'solana',
        'avalanche',
        'cardano'
      ),
      allowNull: true
    },
    defiProtocol: {
      type: DataTypes.STRING,
      allowNull: true
    },
    yieldRate: {
      type: DataTypes.DECIMAL(8, 4),
      allowNull: true
    },
    liquidationThreshold: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      defaultValue: 150.00 // 150% collateralization ratio
    },
    applicationData: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    riskScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 100
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'loan_applications',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['loan_type']
      },
      {
        fields: ['submitted_at']
      },
      {
        fields: ['reviewed_by']
      }
    ]
  });

  LoanApplication.associate = function(models) {
    LoanApplication.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
    
    LoanApplication.belongsTo(models.User, {
      foreignKey: 'reviewedBy',
      as: 'reviewer'
    });
    
    LoanApplication.hasMany(models.Document, {
      foreignKey: 'applicationId',
      as: 'documents'
    });
    
    LoanApplication.hasOne(models.ProcessingFee, {
      foreignKey: 'applicationId',
      as: 'processingFee'
    });
    
    LoanApplication.hasOne(models.Loan, {
      foreignKey: 'applicationId',
      as: 'loan'
    });
  };

  return LoanApplication;
};