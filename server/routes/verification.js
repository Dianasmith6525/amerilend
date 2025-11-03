const express = require('express');
const { PlaidApi, Configuration, PlaidEnvironments } = require('plaid');
const axios = require('axios');
const { LoanApplication, CreditReport, IncomeVerification } = require('../models');
const { authenticateToken, auditLog } = require('../middleware/auth');

const router = express.Router();

// Initialize Plaid client
const plaidConfig = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});
const plaidClient = new PlaidApi(plaidConfig);

// Create Plaid Link Token
router.post('/plaid/link-token', 
  authenticateToken,
  async (req, res) => {
    try {
      const { applicationId } = req.body;

      const request = {
        user: {
          client_user_id: req.user.id,
        },
        client_name: 'AmeriLend',
        products: ['income_verification', 'identity'],
        country_codes: ['US'],
        language: 'en',
        income_verification: {
          income_source_types: ['bank', 'payroll'],
          bank_income: {
            days_requested: 180
          },
          payroll_income: {
            is_update_mode: false
          }
        }
      };

      const response = await plaidClient.linkTokenCreate(request);
      
      res.json({
        link_token: response.data.link_token
      });
    } catch (error) {
      console.error('Error creating Plaid link token:', error);
      res.status(500).json({
        message: 'Error creating Plaid link token'
      });
    }
  }
);

// Exchange public token for access token and verify income
router.post('/plaid/exchange-token', 
  authenticateToken,
  auditLog('INCOME_VERIFICATION', 'IncomeVerification'),
  async (req, res) => {
    try {
      const { public_token, applicationId } = req.body;

      // Exchange public token for access token
      const exchangeResponse = await plaidClient.linkTokenExchange({
        public_token: public_token
      });
      
      const accessToken = exchangeResponse.data.access_token;

      // Get account information
      const accountsResponse = await plaidClient.accountsGet({
        access_token: accessToken
      });

      // Get income verification
      const incomeResponse = await plaidClient.incomeVerificationGet({
        access_token: accessToken
      });

      const incomeData = incomeResponse.data;
      const monthlyIncome = incomeData.income?.last_year_income / 12 || 0;
      const annualIncome = incomeData.income?.last_year_income || 0;

      // Save income verification
      const incomeVerification = await IncomeVerification.create({
        applicationId,
        verificationMethod: 'plaid',
        status: 'verified',
        monthlyIncome,
        annualIncome,
        plaidAccessToken: accessToken,
        incomeData: incomeData,
        verifiedAt: new Date(),
        confidenceScore: 95
      });

      res.json({
        message: 'Income verification completed successfully',
        monthlyIncome,
        annualIncome,
        verificationId: incomeVerification.id
      });
    } catch (error) {
      console.error('Error exchanging Plaid token:', error);
      res.status(500).json({
        message: 'Error completing income verification'
      });
    }
  }
);

// Get credit report from Experian
router.post('/credit-report', 
  authenticateToken,
  auditLog('CREDIT_CHECK', 'CreditReport'),
  async (req, res) => {
    try {
      const { applicationId } = req.body;

      const application = await LoanApplication.findOne({
        where: { 
          id: applicationId,
          userId: req.user.id
        },
        include: [
          {
            model: require('../models').User,
            as: 'user'
          }
        ]
      });

      if (!application) {
        return res.status(404).json({
          message: 'Loan application not found'
        });
      }

      // Mock Experian API call (replace with actual API integration)
      const mockCreditData = {
        creditScore: Math.floor(Math.random() * (850 - 300) + 300),
        totalAccounts: Math.floor(Math.random() * 15) + 1,
        openAccounts: Math.floor(Math.random() * 10) + 1,
        totalBalance: Math.floor(Math.random() * 50000),
        totalCreditLimit: Math.floor(Math.random() * 100000) + 10000,
        derogatory: Math.floor(Math.random() * 3),
        inquiries: Math.floor(Math.random() * 5),
        accounts: [
          {
            accountType: 'Credit Card',
            balance: Math.floor(Math.random() * 5000),
            creditLimit: Math.floor(Math.random() * 10000) + 5000,
            status: 'Open'
          }
        ]
      };

      mockCreditData.creditUtilization = (mockCreditData.totalBalance / mockCreditData.totalCreditLimit * 100).toFixed(2);

      // Save credit report
      const creditReport = await CreditReport.create({
        applicationId,
        reportProvider: 'experian',
        creditScore: mockCreditData.creditScore,
        reportData: mockCreditData,
        totalAccounts: mockCreditData.totalAccounts,
        openAccounts: mockCreditData.openAccounts,
        totalBalance: mockCreditData.totalBalance,
        totalCreditLimit: mockCreditData.totalCreditLimit,
        creditUtilization: mockCreditData.creditUtilization,
        derogatory: mockCreditData.derogatory,
        inquiries: mockCreditData.inquiries
      });

      // Update application with credit score
      await application.update({
        creditScore: mockCreditData.creditScore
      });

      res.json({
        message: 'Credit report retrieved successfully',
        creditScore: mockCreditData.creditScore,
        reportId: creditReport.id
      });
    } catch (error) {
      console.error('Error retrieving credit report:', error);
      res.status(500).json({
        message: 'Error retrieving credit report'
      });
    }
  }
);

// Get income verification status
router.get('/income/:applicationId', 
  authenticateToken,
  async (req, res) => {
    try {
      const { applicationId } = req.params;

      const incomeVerification = await IncomeVerification.findOne({
        where: { applicationId },
        include: [
          {
            model: LoanApplication,
            as: 'application',
            where: { userId: req.user.id }
          }
        ]
      });

      if (!incomeVerification) {
        return res.status(404).json({
          message: 'Income verification not found'
        });
      }

      res.json(incomeVerification);
    } catch (error) {
      console.error('Error fetching income verification:', error);
      res.status(500).json({
        message: 'Error fetching income verification'
      });
    }
  }
);

// Get credit report
router.get('/credit/:applicationId', 
  authenticateToken,
  async (req, res) => {
    try {
      const { applicationId } = req.params;

      const creditReport = await CreditReport.findOne({
        where: { applicationId },
        include: [
          {
            model: LoanApplication,
            as: 'application',
            where: { userId: req.user.id }
          }
        ]
      });

      if (!creditReport) {
        return res.status(404).json({
          message: 'Credit report not found'
        });
      }

      res.json(creditReport);
    } catch (error) {
      console.error('Error fetching credit report:', error);
      res.status(500).json({
        message: 'Error fetching credit report'
      });
    }
  }
);

module.exports = router;