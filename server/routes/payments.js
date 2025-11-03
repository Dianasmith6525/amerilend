const express = require('express');
const router = express.Router();
const AuthorizeNetService = require('../services/authorizeNetService');
const BitcoinPaymentService = require('../services/bitcoinService');
const getPaymentScheduler = require('../services/paymentScheduler');
const { authenticateToken, auditLog } = require('../middleware/auth');

// ✅ AUTHORIZE.NET IS THE PRIMARY PAYMENT PROCESSOR
const authorizeNet = new AuthorizeNetService();
const bitcoinService = new BitcoinPaymentService();
const paymentScheduler = getPaymentScheduler();

// Create payment intent for card payments using Authorize.Net
router.post('/create-payment-intent', 
  authenticateToken,
  auditLog('CREATE', 'PaymentIntent'),
  async (req, res) => {
    try {
      const { amount, currency = 'usd', loanId, description } = req.body;
      const userId = req.user.userId;

      // Validate amount
      if (!amount || amount < 0.50) {
        return res.status(400).json({
          error: 'Minimum payment amount is $0.50'
        });
      }

      // Use Authorize.Net for all card payments
      const transactionData = {
        amount: parseFloat(amount),
        description: description || 'AmeriLend Payment',
        orderId: `${loanId || 'general'}-${Date.now()}`,
        userId
      };
      
      res.json({
        success: true,
        processor: 'authorize_net',
        transactionData,
        message: 'Payment ready for Authorize.Net processing'
      });
    } catch (error) {
      console.error('❌ Payment intent error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create payment intent'
      });
    }
  }
);

// Setup ACH bank transfer (NEW)
router.post('/setup-ach', 
  authenticateToken,
  auditLog('CREATE', 'ACHSetup'),
  async (req, res) => {
    try {
      const { bankAccountNumber, routingNumber, accountType, accountHolderName } = req.body;
      const userId = req.user.userId;

      // Validate routing number (basic check)
      if (!/^\d{9}$/.test(routingNumber)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid routing number format'
        });
      }

      // ACH setup (in production, integrate with bank verification service)
      const achSetup = {
        id: `ach_${Date.now()}`,
        accountType,
        accountHolderName,
        last4: bankAccountNumber.slice(-4),
        routingNumber,
        status: 'verified'
      };

      res.json({
        success: true,
        message: 'ACH bank account setup successfully',
        achAccount: achSetup
      });
    } catch (error) {
      console.error('❌ ACH setup error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to setup ACH bank account'
      });
    }
  }
);

// Process ACH payment (NEW)
router.post('/ach-payment', 
  authenticateToken,
  auditLog('CREATE', 'ACHPayment'),
  async (req, res) => {
    try {
      const { amount, loanId, description } = req.body;
      const userId = req.user.userId;

      // Validate amount
      if (!amount || amount < 1) {
        return res.status(400).json({
          success: false,
          error: 'Minimum ACH payment amount is $1.00'
        });
      }

      // Mock ACH payment processing
      const achPayment = {
        id: `ach_pay_${Date.now()}`,
        amount,
        currency: 'usd',
        status: 'processing',
        estimatedCompletionDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 business days
        description: description || 'AmeriLend ACH Payment'
      };

      res.json({
        success: true,
        payment: achPayment,
        message: 'ACH payment initiated. Processing time: 2-3 business days'
      });
    } catch (error) {
      console.error('❌ ACH payment error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process ACH payment'
      });
    }
  }
);

// Setup automatic payments (NEW)
router.post('/setup-autopay', 
  authenticateToken,
  auditLog('CREATE', 'AutoPay'),
  async (req, res) => {
    try {
      const { loanId, amount, dayOfMonth, paymentMethod } = req.body;
      const userId = req.user.userId;

      // Validate inputs
      if (!loanId || !amount || !dayOfMonth || !paymentMethod) {
        return res.status(400).json({
          success: false,
          error: 'Missing required autopay information'
        });
      }

      // Mock autopay setup
      const autopaySetup = {
        id: `autopay_${Date.now()}`,
        loanId,
        amount,
        dayOfMonth,
        paymentMethod,
        status: 'active',
        nextPaymentDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, dayOfMonth)
      };

      res.json({
        success: true,
        message: 'Automatic payments setup successfully',
        autopay: autopaySetup
      });
    } catch (error) {
      console.error('❌ Autopay setup error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to setup automatic payments'
      });
    }
  }
);

// Process refund (NEW)
router.post('/refund', 
  authenticateToken,
  auditLog('CREATE', 'Refund'),
  async (req, res) => {
    try {
      const { paymentId, amount, reason } = req.body;
      const userId = req.user.userId;

      // Mock refund processing
      const refund = {
        id: `refund_${Date.now()}`,
        paymentId,
        amount,
        reason: reason || 'requested_by_customer',
        status: 'processing',
        estimatedCompletionDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 business days
      };

      res.json({
        success: true,
        refund,
        message: 'Refund initiated. Processing time: 3-5 business days'
      });
    } catch (error) {
      console.error('❌ Refund error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process refund'
      });
    }
  }
);

// Get payment history with enhanced analytics (ENHANCED)
router.get('/history', 
  authenticateToken,
  async (req, res) => {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 10, loanId, startDate, endDate } = req.query;

      // Mock payment history with rich data
      const mockPayments = [
        {
          id: 'pay_1',
          amount: 250.00,
          currency: 'usd',
          status: 'succeeded',
          paymentMethod: 'card',
          last4: '4242',
          brand: 'visa',
          description: 'Monthly loan payment',
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        },
        {
          id: 'pay_2',
          amount: 500.00,
          currency: 'usd',
          status: 'succeeded',
          paymentMethod: 'ach',
          accountType: 'checking',
          last4: '1234',
          description: 'Extra principal payment',
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - 57 * 24 * 60 * 60 * 1000)
        },
        {
          id: 'pay_3',
          amount: 250.00,
          currency: 'usd',
          status: 'succeeded',
          paymentMethod: 'autopay',
          last4: '4242',
          brand: 'visa',
          description: 'Automatic monthly payment',
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        }
      ];

      // Calculate analytics
      const totalPaid = mockPayments.reduce((sum, payment) => sum + payment.amount, 0);
      const successRate = (mockPayments.filter(p => p.status === 'succeeded').length / mockPayments.length) * 100;
      const averagePayment = totalPaid / mockPayments.length;

      res.json({
        success: true,
        payments: mockPayments.slice((page - 1) * limit, page * limit),
        analytics: {
          totalPaid,
          successRate: successRate.toFixed(1),
          averagePayment: averagePayment.toFixed(2),
          totalTransactions: mockPayments.length
        },
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(mockPayments.length / limit),
          totalCount: mockPayments.length
        }
      });
    } catch (error) {
      console.error('❌ Payment history error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch payment history'
      });
    }
  }
);

/**
 * Process credit card payment via Authorize.Net
 * POST /api/payments/credit-card
 */
router.post('/credit-card', async (req, res) => {
  try {
    const {
      amount,
      cardNumber,
      expirationDate,
      cardCode,
      firstName,
      lastName,
      email,
      loanId,
      paymentType, // 'loan_fee', 'monthly_payment', 'early_payment'
    } = req.body;

    // Validate required fields
    if (!amount || !cardNumber || !expirationDate || !cardCode || !firstName || !lastName || !email) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment information',
      });
    }

    // Process payment
    const result = await authorizeNet.processPayment({
      amount: parseFloat(amount),
      cardNumber,
      expirationDate,
      cardCode,
      firstName,
      lastName,
      email,
      invoiceNumber: `LOAN-${loanId}-${Date.now()}`,
      description: `AmeriLend ${paymentType || 'Payment'} - Loan #${loanId}`,
    });

    // TODO: Save transaction to database
    // const transaction = await Transaction.create({
    //   userId: req.user.id,
    //   loanId,
    //   amount,
    //   paymentMethod: 'credit_card',
    //   paymentType,
    //   transactionId: result.transactionId,
    //   authCode: result.authCode,
    //   status: 'completed',
    // });

    res.json({
      success: true,
      message: 'Payment processed successfully',
      transactionId: result.transactionId,
      authCode: result.authCode,
      accountNumber: result.accountNumber,
    });
  } catch (error) {
    console.error('Credit card payment error:', error);
    res.status(500).json({
      success: false,
      message: error.error || 'Payment processing failed',
    });
  }
});

/**
 * Create Bitcoin payment invoice
 * POST /api/payments/bitcoin/create-invoice
 */
router.post('/bitcoin/create-invoice', async (req, res) => {
  try {
    const {
      loanId,
      amount, // USD amount
      paymentType,
    } = req.body;

    if (!loanId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment information',
      });
    }

    const invoice = await bitcoinService.createInvoice({
      orderId: `LOAN-${loanId}-${Date.now()}`,
      usdAmount: parseFloat(amount),
      description: `AmeriLend ${paymentType || 'Payment'} - Loan #${loanId}`,
      expiresInMinutes: 30,
    });

    // TODO: Save invoice to database
    // await BitcoinInvoice.create({
    //   userId: req.user.id,
    //   loanId,
    //   invoiceId: invoice.invoiceId,
    //   usdAmount: invoice.usdAmount,
    //   btcAmount: invoice.btcAmount,
    //   address: invoice.paymentAddress,
    //   status: 'pending',
    //   expiresAt: invoice.expiresAt,
    // });

    res.json({
      success: true,
      invoice,
    });
  } catch (error) {
    console.error('Bitcoin invoice creation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create Bitcoin invoice',
    });
  }
});

/**
 * Check Bitcoin payment status
 * GET /api/payments/bitcoin/check/:address
 */
router.get('/bitcoin/check/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { expectedAmount } = req.query;

    if (!expectedAmount) {
      return res.status(400).json({
        success: false,
        message: 'Expected amount is required',
      });
    }

    const status = await bitcoinService.checkTransaction(address, parseFloat(expectedAmount));

    res.json({
      success: true,
      ...status,
    });
  } catch (error) {
    console.error('Bitcoin payment check error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to check payment status',
    });
  }
});

/**
 * Get Bitcoin transaction details
 * GET /api/payments/bitcoin/transaction/:txHash
 */
router.get('/bitcoin/transaction/:txHash', async (req, res) => {
  try {
    const { txHash } = req.params;
    const details = await bitcoinService.getTransactionDetails(txHash);

    res.json({
      success: true,
      transaction: details,
    });
  } catch (error) {
    console.error('Bitcoin transaction details error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch transaction details',
    });
  }
});

/**
 * Get current Bitcoin price
 * GET /api/payments/bitcoin/price
 */
router.get('/bitcoin/price', async (req, res) => {
  try {
    const price = await bitcoinService.getBitcoinPrice();
    
    res.json({
      success: true,
      price,
      currency: 'USD',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Bitcoin price fetch error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch Bitcoin price',
    });
  }
});

/**
 * Convert USD to Bitcoin
 * POST /api/payments/bitcoin/convert
 */
router.post('/bitcoin/convert', async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({
        success: false,
        message: 'Amount is required',
      });
    }

    const conversion = await bitcoinService.convertUsdToBtc(parseFloat(amount));

    res.json({
      success: true,
      ...conversion,
    });
  } catch (error) {
    console.error('USD to BTC conversion error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to convert amount',
    });
  }
});

/**
 * Refund a credit card transaction
 * POST /api/payments/refund
 */
router.post('/refund', async (req, res) => {
  try {
    const {
      transactionId,
      amount,
      cardNumber, // Last 4 digits
    } = req.body;

    if (!transactionId || !amount || !cardNumber) {
      return res.status(400).json({
        success: false,
        message: 'Missing required refund information',
      });
    }

    const result = await authorizeNet.refundTransaction({
      transactionId,
      amount: parseFloat(amount),
      cardNumber,
    });

    // TODO: Update transaction status in database

    res.json({
      success: true,
      message: 'Refund processed successfully',
      refundTransactionId: result.transactionId,
    });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({
      success: false,
      message: error.error || 'Refund processing failed',
    });
  }
});

/**
 * Get transaction details
 * GET /api/payments/transaction/:id
 */
router.get('/transaction/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const details = await authorizeNet.getTransactionDetails(id);

    res.json({
      success: true,
      transaction: details,
    });
  } catch (error) {
    console.error('Transaction details error:', error);
    res.status(500).json({
      success: false,
      message: error.error || 'Failed to fetch transaction details',
    });
  }
});

/**
 * Get payment methods for a user
 * GET /api/payments/methods
 */
router.get('/methods', async (req, res) => {
  // TODO: Fetch saved payment methods from database
  res.json({
    success: true,
    methods: [
      {
        id: 1,
        type: 'credit_card',
        last4: '1234',
        brand: 'Visa',
        expiryMonth: 12,
        expiryYear: 2026,
        isDefault: true,
      },
      {
        id: 2,
        type: 'bitcoin',
        address: bitcoinService.walletAddress,
        network: process.env.BITCOIN_NETWORK || 'testnet',
      },
    ],
  });
});

/**
 * Enroll in auto-pay
 * POST /api/payments/auto-pay/enroll
 */
router.post('/auto-pay/enroll', async (req, res) => {
  try {
    const {
      loanId,
      paymentAmount,
      frequency,
      startDate,
      paymentMethod,
      userId,
    } = req.body;

    if (!loanId || !paymentAmount || !frequency || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Missing required enrollment information',
      });
    }

    const result = paymentScheduler.enrollAutoPayment({
      loanId,
      userId: userId || 'user-1', // Should come from auth middleware
      paymentAmount: parseFloat(paymentAmount),
      frequency,
      startDate: startDate ? new Date(startDate) : new Date(),
      paymentMethod,
    });

    res.json(result);
  } catch (error) {
    console.error('Auto-pay enrollment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to enroll in auto-pay',
    });
  }
});

/**
 * Cancel auto-pay
 * POST /api/payments/auto-pay/cancel/:loanId
 */
router.post('/auto-pay/cancel/:loanId', async (req, res) => {
  try {
    const { loanId } = req.params;
    const result = paymentScheduler.cancelAutoPayment(loanId);
    res.json(result);
  } catch (error) {
    console.error('Auto-pay cancellation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to cancel auto-pay',
    });
  }
});

/**
 * Update auto-pay settings
 * PUT /api/payments/auto-pay/:loanId
 */
router.put('/auto-pay/:loanId', async (req, res) => {
  try {
    const { loanId } = req.params;
    const updates = req.body;
    const result = paymentScheduler.updateAutoPayment(loanId, updates);
    res.json(result);
  } catch (error) {
    console.error('Auto-pay update error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update auto-pay',
    });
  }
});

/**
 * Get auto-pay status
 * GET /api/payments/auto-pay/status/:loanId
 */
router.get('/auto-pay/status/:loanId', async (req, res) => {
  try {
    const { loanId } = req.params;
    const status = paymentScheduler.getAutoPayStatus(loanId);
    res.json({
      success: true,
      ...status,
    });
  } catch (error) {
    console.error('Auto-pay status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get auto-pay status',
    });
  }
});

/**
 * Schedule a one-time payment
 * POST /api/payments/schedule
 */
router.post('/schedule', async (req, res) => {
  try {
    const {
      loanId,
      amount,
      scheduledDate,
      paymentMethod,
      userId,
    } = req.body;

    if (!loanId || !amount || !scheduledDate || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment information',
      });
    }

    const paymentId = `SCH-${loanId}-${Date.now()}`;
    const result = paymentScheduler.scheduleOneTimePayment({
      paymentId,
      loanId,
      amount: parseFloat(amount),
      scheduledDate,
      paymentMethod,
      userId: userId || 'user-1',
    });

    res.json(result);
  } catch (error) {
    console.error('Payment scheduling error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to schedule payment',
    });
  }
});

/**
 * Cancel scheduled payment
 * DELETE /api/payments/schedule/:paymentId
 */
router.delete('/schedule/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const result = paymentScheduler.cancelScheduledPayment(paymentId);
    res.json(result);
  } catch (error) {
    console.error('Cancel scheduled payment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to cancel scheduled payment',
    });
  }
});

/**
 * Get scheduled payments for a loan
 * GET /api/payments/schedule/:loanId
 */
router.get('/schedule/:loanId', async (req, res) => {
  try {
    const { loanId } = req.params;
    const payments = paymentScheduler.getScheduledPayments(loanId);
    res.json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error('Get scheduled payments error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get scheduled payments',
    });
  }
});

/**
 * Create a payment plan
 * POST /api/payments/plan
 */
router.post('/plan', async (req, res) => {
  try {
    const {
      loanId,
      totalAmount,
      numberOfPayments,
      frequency,
      startDate,
      paymentMethod,
      userId,
    } = req.body;

    if (!loanId || !totalAmount || !numberOfPayments || !frequency || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment plan information',
      });
    }

    const result = paymentScheduler.createPaymentPlan({
      loanId,
      totalAmount: parseFloat(totalAmount),
      numberOfPayments: parseInt(numberOfPayments),
      frequency,
      startDate: startDate ? new Date(startDate) : new Date(),
      paymentMethod,
      userId: userId || 'user-1',
    });

    res.json(result);
  } catch (error) {
    console.error('Payment plan creation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create payment plan',
    });
  }
});

/**
 * Get payment statistics
 * GET /api/payments/stats
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = paymentScheduler.getPaymentStats();
    res.json({
      success: true,
      ...stats,
    });
  } catch (error) {
    console.error('Payment stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get payment statistics',
    });
  }
});

module.exports = router;
