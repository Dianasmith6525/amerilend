const express = require('express');
const { ProcessingFee, LoanApplication, User } = require('../models');
const { authenticateToken, auditLog } = require('../middleware/auth');
const CryptocurrencyPaymentService = require('../services/CryptocurrencyPaymentService');
const AuthorizeNetPaymentService = require('../services/AuthorizeNetPaymentService');

const router = express.Router();
const cryptoService = new CryptocurrencyPaymentService();
// ✅ AUTHORIZE.NET IS THE PRIMARY PAYMENT PROCESSOR
const authorizeNetService = new AuthorizeNetPaymentService();

// Apply authentication to all routes
router.use(authenticateToken);

// Get processing fee for user's loan application
router.get('/application/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;
    
    // Verify user owns this application
    const application = await LoanApplication.findOne({
      where: { 
        id: applicationId,
        userId: req.user.id 
      }
    });
    
    if (!application) {
      return res.status(404).json({
        message: 'Loan application not found'
      });
    }

    const processingFee = await ProcessingFee.findOne({
      where: { applicationId },
      include: [{
        model: LoanApplication,
        as: 'application',
        attributes: ['id', 'loanAmount', 'status']
      }]
    });

    if (!processingFee) {
      return res.status(404).json({
        message: 'Processing fee not found for this application'
      });
    }

    res.json(processingFee);
  } catch (error) {
    console.error('Error fetching processing fee:', error);
    res.status(500).json({
      message: 'Error fetching processing fee details'
    });
  }
});

// Get available payment methods and current crypto rates
router.get('/:feeId/payment-methods', async (req, res) => {
  try {
    const { feeId } = req.params;
    
    const processingFee = await ProcessingFee.findOne({
      where: { 
        id: feeId,
        userId: req.user.id 
      }
    });

    if (!processingFee) {
      return res.status(404).json({
        message: 'Processing fee not found'
      });
    }

    // Get current crypto prices
    const cryptoPrices = await cryptoService.getCryptoPrices();
    
    // Calculate crypto amounts needed
    const cryptoPayments = {};
    for (const [crypto, price] of Object.entries(cryptoPrices)) {
      const calculation = await cryptoService.calculateCryptoAmount(processingFee.feeAmount, crypto);
      cryptoPayments[crypto] = {
        amount: calculation.cryptoAmount,
        price: calculation.cryptoPrice,
        symbol: crypto.toUpperCase()
      };
    }

    const paymentMethods = {
      fiat: {
        authorize_net: {
          available: !!(process.env.AUTHORIZE_NET_API_LOGIN_ID && process.env.AUTHORIZE_NET_TRANSACTION_KEY),
          name: 'Credit/Debit Card (Authorize.Net)',
          processingFee: '2.9% + $0.30',
          recommended: true
        }
      },
      cryptocurrency: {
        bitcoin: {
          available: true,
          name: 'Bitcoin',
          symbol: 'BTC',
          amount: cryptoPayments.bitcoin?.amount || 0,
          price: cryptoPayments.bitcoin?.price || 0,
          network: 'Bitcoin',
          processingFee: 'Network fees apply'
        },
        ethereum: {
          available: true,
          name: 'Ethereum',
          symbol: 'ETH',
          amount: cryptoPayments.ethereum?.amount || 0,
          price: cryptoPayments.ethereum?.price || 0,
          network: 'Ethereum',
          processingFee: 'Gas fees apply'
        },
        usdt: {
          available: true,
          name: 'USD Tether',
          symbol: 'USDT',
          amount: cryptoPayments.usdt?.amount || 0,
          price: cryptoPayments.usdt?.price || 1,
          network: 'Ethereum/Tron',
          processingFee: 'Network fees apply'
        },
        solana: {
          available: true,
          name: 'Solana',
          symbol: 'SOL',
          amount: cryptoPayments.solana?.amount || 0,
          price: cryptoPayments.solana?.price || 0,
          network: 'Solana',
          processingFee: 'Network fees apply'
        }
      }
    };

    res.json({
      processingFee: {
        id: processingFee.id,
        amount: processingFee.feeAmount,
        currency: 'USD',
        status: processingFee.status,
        dueDate: processingFee.dueDate
      },
      paymentMethods,
      recommendations: {
        fastest: 'authorize_net',  // ✅ PRIMARY: Authorize.Net
        cheapest: 'bitcoin',
        mostPrivate: 'bitcoin',
        recommended: 'authorize_net'  // ✅ PRIMARY PAYMENT PROCESSOR
      }
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({
      message: 'Error fetching payment methods'
    });
  }
});

// Get all processing fees for current user
router.get('/my-fees', async (req, res) => {
  try {
    const processingFees = await ProcessingFee.findAll({
      where: { userId: req.user.id },
      include: [{
        model: LoanApplication,
        as: 'application',
        attributes: ['id', 'loanAmount', 'status', 'createdAt']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(processingFees);
  } catch (error) {
    console.error('Error fetching user processing fees:', error);
    res.status(500).json({
      message: 'Error fetching processing fees'
    });
  }
});

// Create cryptocurrency payment address
router.post('/:feeId/create-crypto-payment', async (req, res) => {
  try {
    const { feeId } = req.params;
    const { cryptocurrency } = req.body; // bitcoin, ethereum, usdt, solana
    
    const processingFee = await ProcessingFee.findOne({
      where: { 
        id: feeId,
        userId: req.user.id,
        status: 'pending'
      }
    });

    if (!processingFee) {
      return res.status(404).json({
        message: 'Processing fee not found or already paid'
      });
    }

    // Check if fee is expired
    if (processingFee.dueDate && new Date() > processingFee.dueDate) {
      return res.status(400).json({
        message: 'Processing fee has expired. Please contact support.'
      });
    }

    // Calculate crypto amount needed
    const cryptoCalculation = await cryptoService.calculateCryptoAmount(
      processingFee.feeAmount, 
      cryptocurrency
    );

    // Generate unique payment address for this user/payment using HD wallet
    const paymentAddress = await cryptoService.generatePaymentAddress(
      cryptocurrency, 
      feeId, 
      req.user.id  // Pass user ID for unique address generation
    );

    // Update processing fee with crypto payment details
    await processingFee.update({
      paymentMethod: cryptocurrency,
      cryptoWalletAddress: paymentAddress.address,
      cryptoNetwork: paymentAddress.network,
      cryptoAmount: cryptoCalculation.cryptoAmount,
      cryptoRate: cryptoCalculation.cryptoPrice,
      metadata: {
        ...processingFee.metadata,
        cryptoPaymentGenerated: new Date(),
        paymentMemo: paymentAddress.memo,
        walletPath: paymentAddress.walletInfo?.path, // Store derivation path for reference
        uniqueAddress: true // Flag indicating this is a unique address
      }
    });

    // Log the wallet generation for audit purposes
    await auditLog(req.user.id, 'CRYPTO_PAYMENT_ADDRESS_GENERATED', {
      processingFeeId: feeId,
      cryptocurrency,
      address: paymentAddress.address,
      network: paymentAddress.network,
      amount: cryptoCalculation.cryptoAmount
    });

    res.json({
      paymentAddress: paymentAddress.address,
      cryptoAmount: cryptoCalculation.cryptoAmount,
      cryptoPrice: cryptoCalculation.cryptoPrice,
      cryptocurrency: cryptocurrency,
      network: paymentAddress.network,
      memo: paymentAddress.memo,
      qrCode: `${cryptocurrency}:${paymentAddress.address}?amount=${cryptoCalculation.cryptoAmount}&label=AmeriLend Processing Fee`,
      expiresAt: processingFee.dueDate,
      instructions: `Send exactly ${cryptoCalculation.cryptoAmount} ${cryptocurrency.toUpperCase()} to your unique payment address above. This address is generated specifically for your payment and will not be reused.`,
      security: {
        uniqueAddress: true,
        personalWallet: true,
        message: "This is your personal payment address - funds sent here are automatically tracked to your account."
      }
    });
  } catch (error) {
    console.error('Error creating crypto payment:', error);
    res.status(500).json({
      message: 'Error creating cryptocurrency payment'
    });
  }
});

// Verify cryptocurrency payment
router.post('/:feeId/verify-crypto-payment', 
  auditLog('CRYPTO_PAYMENT_VERIFY', 'ProcessingFee'),
  async (req, res) => {
    try {
      const { feeId } = req.params;
      const { transactionHash } = req.body;

      const processingFee = await ProcessingFee.findOne({
        where: { 
          id: feeId,
          userId: req.user.id 
        }
      });

      if (!processingFee) {
        return res.status(404).json({
          message: 'Processing fee not found'
        });
      }

      if (processingFee.status === 'paid') {
        return res.status(400).json({
          message: 'Processing fee already paid'
        });
      }

      // Verify payment on blockchain
      const verification = await cryptoService.verifyPayment(
        processingFee.paymentMethod,
        transactionHash,
        processingFee.cryptoAmount,
        processingFee.cryptoWalletAddress
      );

      // Update processing fee with transaction details
      await processingFee.update({
        cryptoTransactionHash: transactionHash,
        cryptoConfirmations: verification.confirmations,
        paymentAttempts: processingFee.paymentAttempts + 1,
        lastPaymentAttempt: new Date(),
        metadata: {
          ...processingFee.metadata,
          verificationAttempt: new Date(),
          verificationResult: verification
        }
      });

      if (verification.verified) {
        // Payment confirmed - update status
        await processingFee.update({
          status: 'paid',
          paidAt: new Date(),
          paymentTransactionId: transactionHash
        });

        res.json({
          message: 'Cryptocurrency payment verified successfully',
          verified: true,
          confirmations: verification.confirmations,
          transactionHash: transactionHash
        });
      } else {
        res.json({
          message: 'Payment verification pending',
          verified: false,
          confirmations: verification.confirmations,
          error: verification.error
        });
      }
    } catch (error) {
      console.error('Error verifying crypto payment:', error);
      res.status(500).json({
        message: 'Error verifying cryptocurrency payment'
      });
    }
  }
);

// Create Authorize.Net hosted payment
router.post('/:feeId/create-authorizenet-payment', async (req, res) => {
  try {
    const { feeId } = req.params;
    
    const processingFee = await ProcessingFee.findOne({
      where: { 
        id: feeId,
        userId: req.user.id,
        status: 'pending'
      },
      include: [{
        model: User,
        as: 'user',
        attributes: ['firstName', 'lastName', 'email']
      }]
    });

    if (!processingFee) {
      return res.status(404).json({
        message: 'Processing fee not found or already paid'
      });
    }

    // Check if fee is expired
    if (processingFee.dueDate && new Date() > processingFee.dueDate) {
      return res.status(400).json({
        message: 'Processing fee has expired. Please contact support.'
      });
    }

    // Create hosted payment form
    const paymentData = {
      amount: processingFee.feeAmount,
      orderId: `PF-${processingFee.id}-${Date.now()}`,
      description: `AmeriLend Processing Fee - Application #${processingFee.applicationId}`,
      customerEmail: processingFee.user.email,
      returnUrl: `${process.env.FRONTEND_URL}/processing-fee/payment-complete?feeId=${feeId}`,
      cancelUrl: `${process.env.FRONTEND_URL}/processing-fee/payment-cancelled?feeId=${feeId}`
    };

    const hostedPayment = await authorizeNetService.createHostedPaymentToken(paymentData);

    // Update processing fee with Authorize.Net details
    await processingFee.update({
      paymentMethod: 'authorize_net',
      metadata: {
        ...processingFee.metadata,
        authorizeNetToken: hostedPayment.token,
        authorizeNetOrderId: paymentData.orderId,
        paymentFormGenerated: new Date()
      }
    });

    res.json({
      token: hostedPayment.token,
      formUrl: hostedPayment.formUrl,
      amount: processingFee.feeAmount,
      orderId: paymentData.orderId,
      environment: hostedPayment.environment
    });
  } catch (error) {
    console.error('Error creating Authorize.Net payment:', error);
    res.status(500).json({
      message: 'Error creating Authorize.Net payment'
    });
  }
});

// Process direct Authorize.Net payment
router.post('/:feeId/process-authorizenet-payment', 
  auditLog('AUTHORIZENET_PAYMENT', 'ProcessingFee'),
  async (req, res) => {
    try {
      const { feeId } = req.params;
      const {
        cardNumber,
        expirationDate,
        cardCode,
        firstName,
        lastName,
        address,
        city,
        state,
        zip
      } = req.body;

      const processingFee = await ProcessingFee.findOne({
        where: { 
          id: feeId,
          userId: req.user.id,
          status: 'pending'
        },
        include: [{
          model: User,
          as: 'user',
          attributes: ['email']
        }]
      });

      if (!processingFee) {
        return res.status(404).json({
          message: 'Processing fee not found or already paid'
        });
      }

      // Process payment with Authorize.Net
      const paymentData = {
        amount: processingFee.feeAmount,
        cardNumber,
        expirationDate,
        cardCode,
        firstName,
        lastName,
        email: processingFee.user.email,
        address,
        city,
        state,
        zip,
        orderId: `PF-${processingFee.id}-${Date.now()}`,
        description: `AmeriLend Processing Fee - Application #${processingFee.applicationId}`
      };

      const paymentResult = await authorizeNetService.createPaymentTransaction(paymentData);

      // Update processing fee with payment details
      await processingFee.update({
        paymentMethod: 'authorize_net',
        authorizeNetTransactionId: paymentResult.transactionId,
        authorizeNetAuthCode: paymentResult.authCode,
        authorizeNetAvsResponse: paymentResult.avsResultCode,
        authorizeNetCvvResponse: paymentResult.cvvResultCode,
        paymentAttempts: processingFee.paymentAttempts + 1,
        lastPaymentAttempt: new Date(),
        metadata: {
          ...processingFee.metadata,
          authorizeNetResponse: paymentResult.rawResponse
        }
      });

      if (paymentResult.success) {
        // Payment successful
        await processingFee.update({
          status: 'paid',
          paidAt: new Date(),
          paymentTransactionId: paymentResult.transactionId
        });

        res.json({
          message: 'Payment processed successfully',
          success: true,
          transactionId: paymentResult.transactionId,
          authCode: paymentResult.authCode
        });
      } else {
        // Payment failed
        await processingFee.update({
          paymentFailureReason: paymentResult.responseText
        });

        res.status(400).json({
          message: 'Payment failed',
          success: false,
          error: paymentResult.responseText,
          declined: paymentResult.declined
        });
      }
    } catch (error) {
      console.error('Error processing Authorize.Net payment:', error);
      res.status(500).json({
        message: 'Error processing payment'
      });
    }
  }
);

// Authorize.Net webhook handler
router.post('/authorizenet-webhook', async (req, res) => {
  try {
    const signature = req.headers['x-anet-signature'];
    const timestamp = req.headers['x-timestamp'];
    const payload = JSON.stringify(req.body);

    // Validate webhook signature
    const isValid = authorizeNetService.validateWebhookSignature(payload, signature, timestamp);
    
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid webhook signature' });
    }

    const eventType = req.body.eventType;
    const payload_data = req.body.payload;

    if (eventType === 'net.authorize.payment.authcapture.created') {
      // Payment captured - update processing fee if found
      const orderId = payload_data.orderId;
      const transactionId = payload_data.id;
      
      if (orderId && orderId.startsWith('PF-')) {
        const feeIdMatch = orderId.match(/PF-(\d+)-/);
        if (feeIdMatch) {
          const feeId = feeIdMatch[1];
          
          const processingFee = await ProcessingFee.findByPk(feeId);
          if (processingFee && processingFee.status === 'pending') {
            await processingFee.update({
              status: 'paid',
              paidAt: new Date(),
              paymentTransactionId: transactionId,
              authorizeNetTransactionId: transactionId
            });
          }
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error handling Authorize.Net webhook:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Create payment intent for processing fee (Authorize.Net)
router.post('/:feeId/create-payment-intent', async (req, res) => {
  try {
    const { feeId } = req.params;
    
    const processingFee = await ProcessingFee.findOne({
      where: { 
        id: feeId,
        userId: req.user.id,
        status: 'pending'
      }
    });

    if (!processingFee) {
      return res.status(404).json({
        message: 'Processing fee not found or already paid'
      });
    }

    // Check if fee is expired
    if (processingFee.dueDate && new Date() > processingFee.dueDate) {
      return res.status(400).json({
        message: 'Processing fee has expired. Please contact support.'
      });
    }

    // Create Authorize.Net transaction
    const transactionData = {
      amount: processingFee.feeAmount,
      description: processingFee.description || 'Processing Fee Payment',
      orderId: `fee_${processingFee.id}_${Date.now()}`,
      metadata: {
        processingFeeId: processingFee.id,
        applicationId: processingFee.applicationId,
        userId: processingFee.userId,
        type: 'processing_fee'
      }
    };

    // Update processing fee with payment method
    await processingFee.update({
      paymentMethod: 'authorize_net'
    });

    res.json({
      success: true,
      processor: 'authorize_net',
      transactionData,
      processingFee: {
        id: processingFee.id,
        amount: processingFee.feeAmount,
        currency: processingFee.currency,
        description: processingFee.description,
        dueDate: processingFee.dueDate
      }
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({
      message: 'Error creating payment intent'
    });
  }
});

// Confirm processing fee payment (Authorize.Net)
router.post('/:feeId/confirm-payment', 
  auditLog('PAYMENT', 'ProcessingFee'),
  async (req, res) => {
    try {
      const { feeId } = req.params;
      const { transactionId, paymentMethodId } = req.body;

      const processingFee = await ProcessingFee.findOne({
        where: { 
          id: feeId,
          userId: req.user.id 
        }
      });

      if (!processingFee) {
        return res.status(404).json({
          message: 'Processing fee not found'
        });
      }

      if (processingFee.status === 'paid') {
        return res.status(400).json({
          message: 'Processing fee already paid'
        });
      }

      // Update processing fee status
      await processingFee.update({
        status: 'paid',
        paidAt: new Date(),
        paymentMethodId: paymentMethodId,
        transactionId: transactionId,
        metadata: {
          ...processingFee.metadata,
          paymentConfirmedAt: new Date(),
          authorizeNetTransaction: transactionId
        }
      });

      res.json({
        message: 'Processing fee payment confirmed successfully',
        processingFee: {
          id: processingFee.id,
          status: 'paid',
          paidAt: processingFee.paidAt,
          amount: processingFee.feeAmount
        }
      });
    } catch (error) {
      console.error('Error confirming payment:', error);
      res.status(500).json({
        message: 'Error confirming payment'
      });
    }
  }
);

// Manual payment recording (for admin use)
router.post('/:feeId/record-manual-payment',
  auditLog('MANUAL_PAYMENT', 'ProcessingFee'),
  async (req, res) => {
    try {
      // This endpoint could be restricted to admin users
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          message: 'Unauthorized. Admin access required.'
        });
      }

      const { feeId } = req.params;
      const { paymentMethod, transactionId, notes } = req.body;

      const processingFee = await ProcessingFee.findByPk(feeId);

      if (!processingFee) {
        return res.status(404).json({
          message: 'Processing fee not found'
        });
      }

      if (processingFee.status === 'paid') {
        return res.status(400).json({
          message: 'Processing fee already paid'
        });
      }

      await processingFee.update({
        status: 'paid',
        paidAt: new Date(),
        paymentMethod: paymentMethod || 'manual',
        transactionId,
        metadata: {
          ...processingFee.metadata,
          manualPaymentRecordedBy: req.user.id,
          manualPaymentNotes: notes,
          recordedAt: new Date()
        }
      });

      res.json({
        message: 'Manual payment recorded successfully',
        processingFee
      });
    } catch (error) {
      console.error('Error recording manual payment:', error);
      res.status(500).json({
        message: 'Error recording manual payment'
      });
    }
  }
);

// Get processing fee payment status
router.get('/:feeId/status', async (req, res) => {
  try {
    const { feeId } = req.params;
    
    const processingFee = await ProcessingFee.findOne({
      where: { 
        id: feeId,
        userId: req.user.id 
      },
      attributes: ['id', 'status', 'feeAmount', 'paidAt', 'dueDate', 'paymentMethod']
    });

    if (!processingFee) {
      return res.status(404).json({
        message: 'Processing fee not found'
      });
    }

    const isExpired = processingFee.dueDate && new Date() > processingFee.dueDate;

    res.json({
      id: processingFee.id,
      status: processingFee.status,
      amount: processingFee.feeAmount,
      paidAt: processingFee.paidAt,
      dueDate: processingFee.dueDate,
      paymentMethod: processingFee.paymentMethod,
      isExpired,
      canPay: processingFee.status === 'pending' && !isExpired
    });
  } catch (error) {
    console.error('Error fetching payment status:', error);
    res.status(500).json({
      message: 'Error fetching payment status'
    });
  }
});

module.exports = router;