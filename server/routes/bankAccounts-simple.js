const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Simple bank account routes that work with existing user structure
router.get('/', authenticateToken, async (req, res) => {
  try {
    // For now, return mock bank account data
    const mockAccounts = [
      {
        id: '1',
        accountType: 'savings',
        accountNumber: '****1234',
        routingNumber: '123456789',
        bankName: 'AmeriLend Bank',
        accountHolderName: `${req.user.firstName} ${req.user.lastName}`,
        balance: '2500.00',
        isActive: true,
        isPrimary: true,
        verificationStatus: 'verified',
        interestRate: '0.0250',
        minimumBalance: '100.00',
        dailyWithdrawalLimit: '500.00',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    res.json({
      success: true,
      data: {
        accounts: mockAccounts,
        totalBalance: '2500.00',
        accountCount: 1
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
    const mockAccount = {
      id: req.params.id,
      accountType: 'savings',
      accountNumber: '****1234',
      routingNumber: '123456789',
      bankName: 'AmeriLend Bank',
      accountHolderName: `${req.user.firstName} ${req.user.lastName}`,
      balance: '2500.00',
      isActive: true,
      isPrimary: true,
      verificationStatus: 'verified',
      interestRate: '0.0250',
      minimumBalance: '100.00',
      dailyWithdrawalLimit: '500.00',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      transactions: [
        {
          id: '1',
          type: 'deposit',
          amount: '1000.00',
          description: 'Initial deposit',
          balanceAfter: '1000.00',
          processedAt: new Date().toISOString(),
          status: 'completed'
        },
        {
          id: '2',
          type: 'deposit',
          amount: '1500.00',
          description: 'Payroll deposit',
          balanceAfter: '2500.00',
          processedAt: new Date().toISOString(),
          status: 'completed'
        }
      ]
    };

    res.json({
      success: true,
      data: mockAccount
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
router.post('/', authenticateToken, async (req, res) => {
  try {
    const newAccount = {
      id: Date.now().toString(),
      accountType: req.body.accountType || 'savings',
      accountNumber: '****' + Math.floor(1000 + Math.random() * 9000),
      routingNumber: req.body.routingNumber || '123456789',
      bankName: req.body.bankName || 'AmeriLend Bank',
      accountHolderName: req.body.accountHolderName || `${req.user.firstName} ${req.user.lastName}`,
      balance: '0.00',
      isActive: true,
      isPrimary: false,
      verificationStatus: 'pending',
      interestRate: req.body.interestRate || '0.0250',
      minimumBalance: '100.00',
      dailyWithdrawalLimit: '500.00',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    res.status(201).json({
      success: true,
      message: 'Bank account created successfully',
      data: newAccount
    });
  } catch (error) {
    console.error('Error creating bank account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create bank account'
    });
  }
});

// Deposit money
router.post('/:id/deposit', authenticateToken, async (req, res) => {
  try {
    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid deposit amount'
      });
    }

    // Mock deposit processing
    const newBalance = 2500 + parseFloat(amount);

    res.json({
      success: true,
      message: 'Deposit successful',
      data: {
        newBalance: newBalance.toFixed(2),
        transactionAmount: amount
      }
    });
  } catch (error) {
    console.error('Error processing deposit:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process deposit'
    });
  }
});

// Withdraw money
router.post('/:id/withdraw', authenticateToken, async (req, res) => {
  try {
    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid withdrawal amount'
      });
    }

    if (parseFloat(amount) > 2500) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient funds'
      });
    }

    // Mock withdrawal processing
    const newBalance = 2500 - parseFloat(amount);

    res.json({
      success: true,
      message: 'Withdrawal successful',
      data: {
        newBalance: newBalance.toFixed(2),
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
router.post('/:id/transfer', authenticateToken, async (req, res) => {
  try {
    const { toAccountId, amount, description } = req.body;

    if (!toAccountId || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid transfer parameters'
      });
    }

    // Mock transfer processing
    const newBalance = 2500 - parseFloat(amount);

    res.json({
      success: true,
      message: 'Transfer successful',
      data: {
        fromAccount: {
          id: req.params.id,
          newBalance: newBalance.toFixed(2)
        },
        toAccount: {
          id: toAccountId,
          newBalance: (2500 + parseFloat(amount)).toFixed(2)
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
router.get('/:id/transactions', authenticateToken, async (req, res) => {
  try {
    const mockTransactions = [
      {
        id: '1',
        type: 'deposit',
        amount: '1000.00',
        description: 'Initial deposit',
        balanceAfter: '1000.00',
        processedAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        status: 'completed'
      },
      {
        id: '2',
        type: 'deposit',
        amount: '1500.00',
        description: 'Payroll deposit',
        balanceAfter: '2500.00',
        processedAt: new Date().toISOString(),
        status: 'completed'
      },
      {
        id: '3',
        type: 'withdrawal',
        amount: '50.00',
        description: 'ATM withdrawal',
        balanceAfter: '2450.00',
        processedAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        status: 'completed'
      }
    ];

    res.json({
      success: true,
      data: {
        transactions: mockTransactions,
        pagination: {
          page: 1,
          limit: 20,
          total: 3,
          pages: 1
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
router.get('/:id/statement', authenticateToken, async (req, res) => {
  try {
    const mockStatement = {
      account: {
        accountNumber: '****1234',
        bankName: 'AmeriLend Bank',
        accountType: 'savings',
        accountHolderName: `${req.user.firstName} ${req.user.lastName}`
      },
      statement: {
        startDate: new Date(Date.now() - 30 * 86400000).toISOString(), // 30 days ago
        endDate: new Date().toISOString(),
        openingBalance: 0,
        closingBalance: 2500,
        totalDeposits: 2500,
        totalWithdrawals: 50,
        totalFees: 0,
        transactionCount: 3,
        transactions: [
          {
            id: '1',
            type: 'deposit',
            amount: '1000.00',
            description: 'Initial deposit',
            balanceAfter: '1000.00',
            processedAt: new Date(Date.now() - 86400000).toISOString(),
            status: 'completed'
          },
          {
            id: '2',
            type: 'deposit',
            amount: '1500.00',
            description: 'Payroll deposit',
            balanceAfter: '2500.00',
            processedAt: new Date().toISOString(),
            status: 'completed'
          }
        ]
      }
    };

    res.json({
      success: true,
      data: mockStatement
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
router.post('/:id/set-primary', authenticateToken, async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Primary account updated successfully',
      data: {
        id: req.params.id,
        isPrimary: true
      }
    });
  } catch (error) {
    console.error('Error setting primary account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to set primary account'
    });
  }
});

module.exports = router;