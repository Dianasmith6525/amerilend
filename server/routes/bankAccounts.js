const express = require('express');
const router = express.Router();
const { BankAccount, Transaction, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult, param } = require('express-validator');

// Validation middlewares
const validateBankAccount = [
  body('accountType').isIn(['checking', 'savings', 'money_market']),
  body('bankName').isLength({ min: 2, max: 100 }).trim(),
  body('accountHolderName').isLength({ min: 2, max: 100 }).trim(),
  body('routingNumber').isLength({ min: 9, max: 9 }).isNumeric(),
  body('accountNumber').isLength({ min: 10, max: 17 }).trim()
];

const validateTransaction = [
  body('amount').isFloat({ min: 0.01 }).toFloat(),
  body('description').isLength({ min: 1, max: 255 }).trim()
];

const validateTransfer = [
  body('amount').isFloat({ min: 0.01 }).toFloat(),
  body('description').isLength({ min: 1, max: 255 }).trim(),
  body('toAccountId').isUUID()
];

// Get all bank accounts for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const bankAccounts = await BankAccount.findByUserId(req.user.id);
    
    // Calculate total balance
    const totalBalance = bankAccounts.reduce((sum, account) => 
      sum + parseFloat(account.balance), 0
    );

    res.json({
      success: true,
      data: {
        accounts: bankAccounts,
        totalBalance: totalBalance.toFixed(2),
        accountCount: bankAccounts.length
      }
    });
  } catch (error) {
    console.error('Error fetching bank accounts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bank accounts'
    });
  }
});

// Get specific bank account
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: [{
        model: Transaction,
        as: 'transactions',
        limit: 20,
        order: [['processedAt', 'DESC']]
      }]
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found'
      });
    }

    res.json({
      success: true,
      data: bankAccount
    });
  } catch (error) {
    console.error('Error fetching bank account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bank account'
    });
  }
});

// Create new bank account
router.post('/', auth, validateBankAccount, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      accountType,
      bankName,
      accountHolderName,
      routingNumber,
      accountNumber,
      interestRate = 0,
      minimumBalance = 0,
      dailyWithdrawalLimit = 500
    } = req.body;

    // Check if account already exists
    const existingAccount = await BankAccount.findOne({
      where: { accountNumber }
    });

    if (existingAccount) {
      return res.status(400).json({
        success: false,
        error: 'Bank account with this account number already exists'
      });
    }

    // Create bank account
    const bankAccount = await BankAccount.create({
      userId: req.user.id,
      accountType,
      bankName,
      accountHolderName,
      routingNumber,
      accountNumber,
      interestRate,
      minimumBalance,
      dailyWithdrawalLimit,
      balance: 0.00
    });

    res.status(201).json({
      success: true,
      message: 'Bank account created successfully',
      data: bankAccount
    });
  } catch (error) {
    console.error('Error creating bank account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create bank account'
    });
  }
});

// Update bank account
router.put('/:id', auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found'
      });
    }

    const allowedUpdates = [
      'bankName', 'accountHolderName', 'isPrimary',
      'dailyWithdrawalLimit', 'isActive'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    await bankAccount.update(updates);

    res.json({
      success: true,
      message: 'Bank account updated successfully',
      data: bankAccount
    });
  } catch (error) {
    console.error('Error updating bank account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update bank account'
    });
  }
});

// Delete bank account (soft delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found'
      });
    }

    // Check if account has balance
    if (parseFloat(bankAccount.balance) > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete account with positive balance'
      });
    }

    // Soft delete
    await bankAccount.destroy();

    res.json({
      success: true,
      message: 'Bank account deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting bank account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete bank account'
    });
  }
});

// Deposit money
router.post('/:id/deposit', auth, validateTransaction, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
        isActive: true
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found or inactive'
      });
    }

    const { amount, description } = req.body;

    await bankAccount.deposit(amount, description);

    res.json({
      success: true,
      message: 'Deposit successful',
      data: {
        newBalance: bankAccount.balance,
        transactionAmount: amount
      }
    });
  } catch (error) {
    console.error('Error processing deposit:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process deposit'
    });
  }
});

// Withdraw money
router.post('/:id/withdraw', auth, validateTransaction, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
        isActive: true
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found or inactive'
      });
    }

    const { amount, description } = req.body;

    await bankAccount.withdraw(amount, description);

    res.json({
      success: true,
      message: 'Withdrawal successful',
      data: {
        newBalance: bankAccount.balance,
        transactionAmount: amount
      }
    });
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to process withdrawal'
    });
  }
});

// Transfer money between accounts
router.post('/:id/transfer', auth, validateTransfer, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const fromAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
        isActive: true
      }
    });

    if (!fromAccount) {
      return res.status(404).json({
        success: false,
        error: 'Source bank account not found or inactive'
      });
    }

    const { toAccountId, amount, description } = req.body;

    const result = await fromAccount.transfer(toAccountId, amount, description);

    res.json({
      success: true,
      message: 'Transfer successful',
      data: {
        fromAccount: {
          id: result.fromAccount.id,
          newBalance: result.fromAccount.balance
        },
        toAccount: {
          id: result.toAccount.id,
          newBalance: result.toAccount.balance
        },
        transferAmount: amount
      }
    });
  } catch (error) {
    console.error('Error processing transfer:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to process transfer'
    });
  }
});

// Get account transactions
router.get('/:id/transactions', auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const { count, rows: transactions } = await Transaction.findAndCountAll({
      where: { bankAccountId: req.params.id },
      order: [['processedAt', 'DESC']],
      limit,
      offset,
      include: [{
        model: BankAccount,
        as: 'relatedAccount',
        attributes: ['accountNumber', 'bankName']
      }]
    });

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transactions'
    });
  }
});

// Get account statement
router.get('/:id/statement', auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found'
      });
    }

    const { startDate, endDate, year, month } = req.query;

    let statement;
    if (year && month) {
      statement = await Transaction.getMonthlyStatement(req.params.id, parseInt(year), parseInt(month));
    } else if (startDate && endDate) {
      statement = await Transaction.getAccountStatement(req.params.id, new Date(startDate), new Date(endDate));
    } else {
      // Default to current month
      const now = new Date();
      statement = await Transaction.getMonthlyStatement(req.params.id, now.getFullYear(), now.getMonth() + 1);
    }

    res.json({
      success: true,
      data: {
        account: {
          accountNumber: bankAccount.accountNumber,
          bankName: bankAccount.bankName,
          accountType: bankAccount.accountType,
          accountHolderName: bankAccount.accountHolderName
        },
        statement
      }
    });
  } catch (error) {
    console.error('Error generating statement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate statement'
    });
  }
});

// Set primary account
router.post('/:id/set-primary', auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
        isActive: true
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found or inactive'
      });
    }

    await bankAccount.update({ isPrimary: true });

    res.json({
      success: true,
      message: 'Primary account updated successfully',
      data: bankAccount
    });
  } catch (error) {
    console.error('Error setting primary account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to set primary account'
    });
  }
});

// Apply interest (admin or scheduled job)
router.post('/:id/apply-interest', auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account ID',
        details: errors.array()
      });
    }

    const bankAccount = await BankAccount.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
        isActive: true
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        success: false,
        error: 'Bank account not found or inactive'
      });
    }

    const interest = await bankAccount.applyInterest();

    res.json({
      success: true,
      message: interest > 0 ? 'Interest applied successfully' : 'No interest to apply',
      data: {
        interestEarned: interest,
        newBalance: bankAccount.balance
      }
    });
  } catch (error) {
    console.error('Error applying interest:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to apply interest'
    });
  }
});

module.exports = router;