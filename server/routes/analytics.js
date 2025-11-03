const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { User, LoanApplication, Loan, Transaction, BankAccount } = require('../models');
const { Op } = require('sequelize');

const router = express.Router();

// Analytics Dashboard Controller
class AnalyticsDashboard {
  
  // Loan Performance Metrics
  async getLoanMetrics(timeframe = '30d') {
    try {
      const dateFilter = this.getDateFilter(timeframe);
      
      // Total loans metrics
      const totalLoans = await Loan.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        attributes: ['loanAmount', 'status', 'interestRate', 'createdAt']
      });

      // Loan applications metrics
      const applications = await LoanApplication.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        attributes: ['loanAmount', 'status', 'loanType', 'createdAt']
      });

      // Calculate metrics
      const metrics = {
        totalLoansIssued: totalLoans.length,
        totalLoanVolume: totalLoans.reduce((sum, loan) => sum + loan.loanAmount, 0),
        averageLoanAmount: totalLoans.length > 0 ? 
          totalLoans.reduce((sum, loan) => sum + loan.loanAmount, 0) / totalLoans.length : 0,
        
        applicationMetrics: {
          totalApplications: applications.length,
          approvedApplications: applications.filter(app => app.status === 'approved').length,
          pendingApplications: applications.filter(app => app.status === 'pending').length,
          rejectedApplications: applications.filter(app => app.status === 'rejected').length,
          approvalRate: applications.length > 0 ? 
            (applications.filter(app => app.status === 'approved').length / applications.length * 100) : 0
        },

        loanTypeDistribution: this.calculateLoanTypeDistribution(applications),
        dailyTrends: this.calculateDailyTrends(applications, timeframe),
        riskAnalysis: this.calculateRiskMetrics(totalLoans)
      };

      return metrics;
    } catch (error) {
      console.error('Error calculating loan metrics:', error);
      throw error;
    }
  }

  // Customer Analytics
  async getCustomerMetrics(timeframe = '30d') {
    try {
      const dateFilter = this.getDateFilter(timeframe);
      
      const users = await User.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        attributes: ['id', 'createdAt', 'lastLogin', 'role', 'annualIncome', 'employmentStatus']
      });

      const bankAccounts = await BankAccount.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        attributes: ['userId', 'accountType', 'balance', 'createdAt']
      });

      return {
        newCustomers: users.length,
        activeCustomers: users.filter(user => 
          user.lastLogin && new Date(user.lastLogin) > new Date(Date.now() - 7*24*60*60*1000)
        ).length,
        customerGrowthRate: this.calculateGrowthRate(users),
        averageCustomerValue: this.calculateAverageCustomerValue(users),
        customerSegmentation: this.segmentCustomers(users),
        bankingAdoption: {
          totalBankAccounts: bankAccounts.length,
          accountTypeDistribution: this.calculateAccountTypeDistribution(bankAccounts),
          averageBalance: bankAccounts.length > 0 ?
            bankAccounts.reduce((sum, acc) => sum + acc.balance, 0) / bankAccounts.length : 0
        }
      };
    } catch (error) {
      console.error('Error calculating customer metrics:', error);
      throw error;
    }
  }

  // Financial Performance
  async getFinancialMetrics(timeframe = '30d') {
    try {
      const dateFilter = this.getDateFilter(timeframe);
      
      // Get transactions for revenue analysis
      const transactions = await Transaction.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        attributes: ['amount', 'transactionType', 'createdAt']
      });

      // Get loan data for interest calculations
      const loans = await Loan.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        attributes: ['loanAmount', 'interestRate', 'status', 'createdAt']
      });

      const revenue = {
        totalRevenue: this.calculateTotalRevenue(loans, transactions),
        interestIncome: this.calculateInterestIncome(loans),
        feeIncome: this.calculateFeeIncome(transactions),
        revenueGrowth: this.calculateRevenueGrowth(loans, timeframe),
        profitMargins: this.calculateProfitMargins(loans),
        defaultRate: this.calculateDefaultRate(loans)
      };

      return revenue;
    } catch (error) {
      console.error('Error calculating financial metrics:', error);
      throw error;
    }
  }

  // Risk Analytics
  async getRiskMetrics(timeframe = '30d') {
    try {
      const dateFilter = this.getDateFilter(timeframe);
      
      const loans = await Loan.findAll({
        where: { createdAt: { [Op.gte]: dateFilter } },
        include: [{ model: User, attributes: ['annualIncome', 'employmentStatus'] }],
        attributes: ['loanAmount', 'interestRate', 'status', 'monthlyPayment']
      });

      return {
        portfolioRisk: this.calculatePortfolioRisk(loans),
        concentrationRisk: this.calculateConcentrationRisk(loans),
        creditQualityDistribution: this.calculateCreditQualityDistribution(loans),
        delinquencyTrends: this.calculateDelinquencyTrends(loans),
        lossProvisions: this.calculateLossProvisions(loans)
      };
    } catch (error) {
      console.error('Error calculating risk metrics:', error);
      throw error;
    }
  }

  // Helper Methods
  getDateFilter(timeframe) {
    const now = new Date();
    switch (timeframe) {
      case '7d': return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d': return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case '90d': return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case '1y': return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default: return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  calculateLoanTypeDistribution(applications) {
    const distribution = {};
    applications.forEach(app => {
      distribution[app.loanType] = (distribution[app.loanType] || 0) + 1;
    });
    return distribution;
  }

  calculateDailyTrends(applications, timeframe) {
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    const trends = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));
      
      const dayApplications = applications.filter(app => 
        new Date(app.createdAt) >= dayStart && new Date(app.createdAt) <= dayEnd
      );
      
      trends.push({
        date: dayStart.toISOString().split('T')[0],
        applications: dayApplications.length,
        volume: dayApplications.reduce((sum, app) => sum + app.loanAmount, 0)
      });
    }
    
    return trends;
  }

  calculateRiskMetrics(loans) {
    const activeLoans = loans.filter(loan => loan.status === 'active');
    const defaultedLoans = loans.filter(loan => loan.status === 'defaulted');
    
    return {
      totalActiveLoans: activeLoans.length,
      totalDefaultedLoans: defaultedLoans.length,
      defaultRate: loans.length > 0 ? (defaultedLoans.length / loans.length * 100) : 0,
      averageInterestRate: activeLoans.length > 0 ?
        activeLoans.reduce((sum, loan) => sum + loan.interestRate, 0) / activeLoans.length : 0
    };
  }

  calculateGrowthRate(users) {
    // Simple month-over-month growth calculation
    const thisMonth = users.filter(user => 
      new Date(user.createdAt) > new Date(Date.now() - 30*24*60*60*1000)
    ).length;
    
    const lastMonth = users.filter(user => {
      const created = new Date(user.createdAt);
      const now = new Date();
      return created > new Date(now.setDate(now.getDate() - 60)) && 
             created <= new Date(now.setDate(now.getDate() - 30));
    }).length;
    
    return lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth * 100) : 100;
  }

  calculateAverageCustomerValue(users) {
    const totalIncome = users.reduce((sum, user) => sum + (user.annualIncome || 0), 0);
    return users.length > 0 ? totalIncome / users.length : 0;
  }

  segmentCustomers(users) {
    const segments = {
      highValue: users.filter(user => user.annualIncome >= 100000).length,
      midValue: users.filter(user => user.annualIncome >= 50000 && user.annualIncome < 100000).length,
      lowValue: users.filter(user => user.annualIncome < 50000).length,
      byEmployment: {}
    };
    
    users.forEach(user => {
      const status = user.employmentStatus || 'unknown';
      segments.byEmployment[status] = (segments.byEmployment[status] || 0) + 1;
    });
    
    return segments;
  }

  calculateAccountTypeDistribution(accounts) {
    const distribution = {};
    accounts.forEach(account => {
      distribution[account.accountType] = (distribution[account.accountType] || 0) + 1;
    });
    return distribution;
  }

  calculateTotalRevenue(loans, transactions) {
    const interestRevenue = this.calculateInterestIncome(loans);
    const feeRevenue = this.calculateFeeIncome(transactions);
    return interestRevenue + feeRevenue;
  }

  calculateInterestIncome(loans) {
    return loans.reduce((sum, loan) => {
      if (loan.status === 'active') {
        // Simplified monthly interest calculation
        const monthlyInterest = (loan.loanAmount * loan.interestRate / 100) / 12;
        return sum + monthlyInterest;
      }
      return sum;
    }, 0);
  }

  calculateFeeIncome(transactions) {
    // Calculate fee income from fee-based transactions
    return transactions
      .filter(tx => tx.transactionType === 'fee')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }

  calculateRevenueGrowth(loans, timeframe) {
    // Simplified revenue growth calculation
    const currentRevenue = this.calculateInterestIncome(loans);
    // In a real implementation, you'd compare with previous period
    return Math.random() * 20 - 10; // Mock growth rate between -10% and +10%
  }

  calculateProfitMargins(loans) {
    const revenue = this.calculateInterestIncome(loans);
    const estimatedCosts = revenue * 0.3; // Assume 30% cost ratio
    return revenue > 0 ? ((revenue - estimatedCosts) / revenue * 100) : 0;
  }

  calculateDefaultRate(loans) {
    const defaultedLoans = loans.filter(loan => loan.status === 'defaulted');
    return loans.length > 0 ? (defaultedLoans.length / loans.length * 100) : 0;
  }

  calculatePortfolioRisk(loans) {
    const totalValue = loans.reduce((sum, loan) => sum + loan.loanAmount, 0);
    const riskWeightedValue = loans.reduce((sum, loan) => {
      const riskWeight = loan.interestRate > 15 ? 1.5 : loan.interestRate > 10 ? 1.2 : 1.0;
      return sum + (loan.loanAmount * riskWeight);
    }, 0);
    
    return {
      totalPortfolioValue: totalValue,
      riskWeightedValue: riskWeightedValue,
      riskRatio: totalValue > 0 ? (riskWeightedValue / totalValue) : 0
    };
  }

  calculateConcentrationRisk(loans) {
    // Group loans by amount ranges
    const ranges = {
      small: loans.filter(loan => loan.loanAmount < 10000).length,
      medium: loans.filter(loan => loan.loanAmount >= 10000 && loan.loanAmount < 50000).length,
      large: loans.filter(loan => loan.loanAmount >= 50000).length
    };
    
    return ranges;
  }

  calculateCreditQualityDistribution(loans) {
    return {
      prime: loans.filter(loan => loan.interestRate < 8).length,
      nearPrime: loans.filter(loan => loan.interestRate >= 8 && loan.interestRate < 15).length,
      subprime: loans.filter(loan => loan.interestRate >= 15).length
    };
  }

  calculateDelinquencyTrends(loans) {
    // Mock delinquency data - in real implementation, you'd track payment status
    return {
      current: loans.filter(loan => loan.status === 'active').length,
      past30: Math.floor(loans.length * 0.05),
      past60: Math.floor(loans.length * 0.02),
      past90: Math.floor(loans.length * 0.01)
    };
  }

  calculateLossProvisions(loans) {
    const totalPortfolio = loans.reduce((sum, loan) => sum + loan.loanAmount, 0);
    const estimatedLossRate = 0.02; // 2% estimated loss rate
    return totalPortfolio * estimatedLossRate;
  }
}

// Initialize analytics engine
const analytics = new AnalyticsDashboard();

// Dashboard overview endpoint
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    // Get all metrics in parallel
    const [loanMetrics, customerMetrics, financialMetrics, riskMetrics] = await Promise.all([
      analytics.getLoanMetrics(timeframe),
      analytics.getCustomerMetrics(timeframe),
      analytics.getFinancialMetrics(timeframe),
      analytics.getRiskMetrics(timeframe)
    ]);

    res.json({
      success: true,
      timeframe,
      dashboard: {
        overview: {
          totalLoans: loanMetrics.totalLoansIssued,
          totalVolume: loanMetrics.totalLoanVolume,
          newCustomers: customerMetrics.newCustomers,
          totalRevenue: financialMetrics.totalRevenue
        },
        loanMetrics,
        customerMetrics,
        financialMetrics,
        riskMetrics,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      message: 'Error generating dashboard data',
      error: error.message
    });
  }
});

// Loan performance endpoint
router.get('/loans', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const metrics = await analytics.getLoanMetrics(timeframe);
    
    res.json({
      success: true,
      timeframe,
      loanMetrics: metrics
    });

  } catch (error) {
    console.error('Loan metrics error:', error);
    res.status(500).json({
      message: 'Error retrieving loan metrics',
      error: error.message
    });
  }
});

// Customer analytics endpoint
router.get('/customers', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const metrics = await analytics.getCustomerMetrics(timeframe);
    
    res.json({
      success: true,
      timeframe,
      customerMetrics: metrics
    });

  } catch (error) {
    console.error('Customer metrics error:', error);
    res.status(500).json({
      message: 'Error retrieving customer metrics',
      error: error.message
    });
  }
});

// Financial performance endpoint
router.get('/financial', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const metrics = await analytics.getFinancialMetrics(timeframe);
    
    res.json({
      success: true,
      timeframe,
      financialMetrics: metrics
    });

  } catch (error) {
    console.error('Financial metrics error:', error);
    res.status(500).json({
      message: 'Error retrieving financial metrics',
      error: error.message
    });
  }
});

// Risk analytics endpoint
router.get('/risk', authenticateToken, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    const metrics = await analytics.getRiskMetrics(timeframe);
    
    res.json({
      success: true,
      timeframe,
      riskMetrics: metrics
    });

  } catch (error) {
    console.error('Risk metrics error:', error);
    res.status(500).json({
      message: 'Error retrieving risk metrics',
      error: error.message
    });
  }
});

// Custom reports endpoint
router.post('/reports/custom', authenticateToken, async (req, res) => {
  try {
    const { reportType, parameters } = req.body;
    
    let reportData;
    
    switch (reportType) {
      case 'loan_performance':
        reportData = await analytics.getLoanMetrics(parameters.timeframe);
        break;
      case 'customer_acquisition':
        reportData = await analytics.getCustomerMetrics(parameters.timeframe);
        break;
      case 'revenue_analysis':
        reportData = await analytics.getFinancialMetrics(parameters.timeframe);
        break;
      case 'risk_assessment':
        reportData = await analytics.getRiskMetrics(parameters.timeframe);
        break;
      default:
        return res.status(400).json({ message: 'Invalid report type' });
    }

    res.json({
      success: true,
      reportType,
      parameters,
      data: reportData,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Custom report error:', error);
    res.status(500).json({
      message: 'Error generating custom report',
      error: error.message
    });
  }
});

module.exports = router;