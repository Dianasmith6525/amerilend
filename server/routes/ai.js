const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { User, LoanApplication } = require('../models');

const router = express.Router();

// AI Loan Pre-Qualification Algorithm
class LoanAI {
  constructor() {
    this.riskFactors = {
      creditScore: {
        excellent: { min: 750, score: 100 },
        good: { min: 700, score: 85 },
        fair: { min: 650, score: 70 },
        poor: { min: 600, score: 50 },
        bad: { min: 0, score: 20 }
      },
      debtToIncome: {
        excellent: { max: 0.2, score: 100 },
        good: { max: 0.3, score: 85 },
        fair: { max: 0.4, score: 70 },
        poor: { max: 0.5, score: 50 },
        bad: { max: 1.0, score: 20 }
      },
      employmentLength: {
        excellent: { min: 60, score: 100 }, // 5+ years
        good: { min: 36, score: 85 }, // 3+ years
        fair: { min: 24, score: 70 }, // 2+ years
        poor: { min: 12, score: 50 }, // 1+ year
        bad: { min: 0, score: 20 }
      },
      incomeStability: {
        salaried: 100,
        selfEmployed: 75,
        contractor: 60,
        unemployed: 10
      }
    };
  }

  // Calculate credit score from basic financial data
  estimateCreditScore(financialData) {
    let baseScore = 650; // Average starting point
    
    // Payment history simulation (35% of score)
    if (financialData.hasLatePayments) baseScore -= 50;
    if (financialData.hasBankruptcy) baseScore -= 100;
    if (financialData.hasForeclosure) baseScore -= 80;
    
    // Credit utilization (30% of score)
    const utilization = financialData.creditCardDebt / (financialData.creditLimit || 1);
    if (utilization < 0.1) baseScore += 50;
    else if (utilization < 0.3) baseScore += 20;
    else if (utilization > 0.7) baseScore -= 40;
    
    // Length of credit history (15% of score)
    if (financialData.creditHistoryYears > 10) baseScore += 30;
    else if (financialData.creditHistoryYears > 5) baseScore += 15;
    
    // Credit mix (10% of score)
    if (financialData.hasMultipleCreditTypes) baseScore += 20;
    
    // New credit (10% of score)
    if (financialData.recentCreditInquiries > 3) baseScore -= 20;
    
    return Math.max(300, Math.min(850, baseScore));
  }

  // Main AI pre-qualification function
  preQualify(applicantData) {
    const {
      annualIncome,
      monthlyDebts,
      employmentStatus,
      employmentLengthMonths,
      loanAmount,
      loanPurpose,
      downPayment = 0,
      financialData = {}
    } = applicantData;

    // Calculate key metrics
    const estimatedCreditScore = this.estimateCreditScore(financialData);
    const monthlyIncome = annualIncome / 12;
    const debtToIncomeRatio = monthlyDebts / monthlyIncome;
    const loanToValueRatio = (loanAmount - downPayment) / loanAmount;

    // Score each factor
    const creditScoreRating = this.scoreCreditScore(estimatedCreditScore);
    const dtiRating = this.scoreDebtToIncome(debtToIncomeRatio);
    const employmentRating = this.scoreEmployment(employmentStatus, employmentLengthMonths);
    const ltvRating = this.scoreLoanToValue(loanToValueRatio);

    // Calculate weighted overall score
    const overallScore = (
      creditScoreRating * 0.35 +
      dtiRating * 0.25 +
      employmentRating * 0.25 +
      ltvRating * 0.15
    );

    // Determine qualification status
    const qualification = this.determineQualification(overallScore, loanAmount, annualIncome);

    return {
      qualified: qualification.approved,
      confidence: qualification.confidence,
      riskLevel: qualification.riskLevel,
      estimatedCreditScore,
      scores: {
        overall: Math.round(overallScore),
        creditScore: creditScoreRating,
        debtToIncome: dtiRating,
        employment: employmentRating,
        loanToValue: ltvRating
      },
      recommendations: this.generateRecommendations(qualification, applicantData),
      estimatedTerms: this.estimateTerms(qualification, loanAmount, estimatedCreditScore),
      factors: {
        debtToIncomeRatio: Math.round(debtToIncomeRatio * 100),
        loanToValueRatio: Math.round(loanToValueRatio * 100),
        monthlyIncome: Math.round(monthlyIncome)
      }
    };
  }

  scoreCreditScore(score) {
    if (score >= 750) return this.riskFactors.creditScore.excellent.score;
    if (score >= 700) return this.riskFactors.creditScore.good.score;
    if (score >= 650) return this.riskFactors.creditScore.fair.score;
    if (score >= 600) return this.riskFactors.creditScore.poor.score;
    return this.riskFactors.creditScore.bad.score;
  }

  scoreDebtToIncome(ratio) {
    if (ratio <= 0.2) return this.riskFactors.debtToIncome.excellent.score;
    if (ratio <= 0.3) return this.riskFactors.debtToIncome.good.score;
    if (ratio <= 0.4) return this.riskFactors.debtToIncome.fair.score;
    if (ratio <= 0.5) return this.riskFactors.debtToIncome.poor.score;
    return this.riskFactors.debtToIncome.bad.score;
  }

  scoreEmployment(status, lengthMonths) {
    const stabilityScore = this.riskFactors.incomeStability[status] || 50;
    
    let lengthScore;
    if (lengthMonths >= 60) lengthScore = this.riskFactors.employmentLength.excellent.score;
    else if (lengthMonths >= 36) lengthScore = this.riskFactors.employmentLength.good.score;
    else if (lengthMonths >= 24) lengthScore = this.riskFactors.employmentLength.fair.score;
    else if (lengthMonths >= 12) lengthScore = this.riskFactors.employmentLength.poor.score;
    else lengthScore = this.riskFactors.employmentLength.bad.score;

    return (stabilityScore * 0.6) + (lengthScore * 0.4);
  }

  scoreLoanToValue(ratio) {
    if (ratio <= 0.6) return 100;  // Excellent - low risk
    if (ratio <= 0.8) return 85;   // Good
    if (ratio <= 0.9) return 70;   // Fair
    if (ratio <= 0.95) return 50;  // Poor
    return 20; // Bad - high risk
  }

  determineQualification(overallScore, loanAmount, annualIncome) {
    const maxLoanRatio = annualIncome * 4; // Conservative 4x income limit
    
    if (overallScore >= 85 && loanAmount <= maxLoanRatio) {
      return {
        approved: true,
        confidence: 95,
        riskLevel: 'Low',
        category: 'Prime'
      };
    } else if (overallScore >= 70 && loanAmount <= maxLoanRatio * 0.8) {
      return {
        approved: true,
        confidence: 80,
        riskLevel: 'Medium',
        category: 'Near-Prime'
      };
    } else if (overallScore >= 55 && loanAmount <= maxLoanRatio * 0.6) {
      return {
        approved: true,
        confidence: 65,
        riskLevel: 'Medium-High',
        category: 'Subprime'
      };
    } else {
      return {
        approved: false,
        confidence: 30,
        riskLevel: 'High',
        category: 'Declined',
        reason: overallScore < 55 ? 'Credit profile too risky' : 'Loan amount too high for income'
      };
    }
  }

  generateRecommendations(qualification, applicantData) {
    const recommendations = [];

    if (!qualification.approved) {
      recommendations.push({
        type: 'improvement',
        title: 'Improve Credit Score',
        description: 'Focus on paying bills on time and reducing credit card balances',
        priority: 'high'
      });
      
      if (applicantData.monthlyDebts / (applicantData.annualIncome / 12) > 0.4) {
        recommendations.push({
          type: 'debt',
          title: 'Reduce Debt-to-Income Ratio',
          description: 'Pay down existing debts before applying for a loan',
          priority: 'high'
        });
      }
    } else {
      recommendations.push({
        type: 'approval',
        title: 'Pre-Qualified!',
        description: 'You meet our initial lending criteria',
        priority: 'info'
      });
      
      if (qualification.riskLevel !== 'Low') {
        recommendations.push({
          type: 'rate',
          title: 'Improve Your Rate',
          description: 'Consider a larger down payment to get better terms',
          priority: 'medium'
        });
      }
    }

    return recommendations;
  }

  estimateTerms(qualification, loanAmount, creditScore) {
    if (!qualification.approved) {
      return {
        interestRate: 'N/A',
        monthlyPayment: 'N/A',
        term: 'N/A'
      };
    }

    // Base rates by credit score and risk level
    let baseRate = 4.5; // Base prime rate
    
    if (creditScore < 650) baseRate += 3.0;
    else if (creditScore < 700) baseRate += 1.5;
    else if (creditScore < 750) baseRate += 0.5;
    
    // Adjust for risk level
    if (qualification.riskLevel === 'Medium') baseRate += 0.75;
    else if (qualification.riskLevel === 'Medium-High') baseRate += 1.5;
    else if (qualification.riskLevel === 'High') baseRate += 2.5;

    const term = 60; // 5 years
    const monthlyRate = baseRate / 100 / 12;
    const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, term)) / 
                          (Math.pow(1 + monthlyRate, term) - 1);

    return {
      interestRate: baseRate.toFixed(2) + '%',
      monthlyPayment: '$' + monthlyPayment.toFixed(2),
      term: term + ' months',
      apr: (baseRate + 0.5).toFixed(2) + '%'
    };
  }
}

// Initialize AI engine
const loanAI = new LoanAI();

// Pre-qualification endpoint
router.post('/prequalify', async (req, res) => {
  try {
    const {
      annualIncome,
      monthlyDebts,
      employmentStatus,
      employmentLengthMonths,
      loanAmount,
      loanPurpose,
      downPayment,
      financialData
    } = req.body;

    // Validate required fields
    if (!annualIncome || !monthlyDebts || !employmentStatus || !loanAmount) {
      return res.status(400).json({
        message: 'Missing required fields for pre-qualification'
      });
    }

    // Run AI pre-qualification
    const result = loanAI.preQualify({
      annualIncome: parseFloat(annualIncome),
      monthlyDebts: parseFloat(monthlyDebts),
      employmentStatus,
      employmentLengthMonths: parseInt(employmentLengthMonths) || 0,
      loanAmount: parseFloat(loanAmount),
      loanPurpose,
      downPayment: parseFloat(downPayment) || 0,
      financialData: financialData || {}
    });

    // Save pre-qualification result if user is authenticated
    const authHeader = req.headers.authorization;
    if (authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Save to database for logged-in users
        await LoanApplication.create({
          userId: decoded.userId,
          loanType: loanPurpose || 'personal',
          loanAmount: parseFloat(loanAmount),
          status: result.qualified ? 'pre_qualified' : 'pre_declined',
          applicationData: {
            preQualificationResult: result,
            submittedAt: new Date()
          }
        });
      } catch (error) {
        console.log('Could not save pre-qualification for user:', error.message);
      }
    }

    res.json({
      success: true,
      result,
      message: result.qualified ? 
        'Congratulations! You are pre-qualified for this loan.' :
        'We were unable to pre-qualify you at this time, but we have recommendations to help improve your eligibility.'
    });

  } catch (error) {
    console.error('Pre-qualification error:', error);
    res.status(500).json({
      message: 'Error processing pre-qualification',
      error: error.message
    });
  }
});

// Credit score prediction endpoint
router.post('/predict-credit-score', async (req, res) => {
  try {
    const financialData = req.body;
    const estimatedScore = loanAI.estimateCreditScore(financialData);
    
    res.json({
      success: true,
      estimatedCreditScore: estimatedScore,
      range: {
        min: Math.max(300, estimatedScore - 25),
        max: Math.min(850, estimatedScore + 25)
      },
      category: estimatedScore >= 750 ? 'Excellent' :
                estimatedScore >= 700 ? 'Good' :
                estimatedScore >= 650 ? 'Fair' :
                estimatedScore >= 600 ? 'Poor' : 'Bad',
      tips: [
        'Pay all bills on time to improve payment history',
        'Keep credit card balances below 30% of limits',
        'Avoid opening too many new credit accounts',
        'Keep old credit accounts open to maintain credit history length'
      ]
    });
  } catch (error) {
    console.error('Credit score prediction error:', error);
    res.status(500).json({
      message: 'Error predicting credit score',
      error: error.message
    });
  }
});

// AI loan recommendations
router.get('/recommendations/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user's financial profile
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get loan history
    const loanHistory = await LoanApplication.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    // Generate personalized recommendations
    const recommendations = {
      loanProducts: [
        {
          type: 'Personal Loan',
          maxAmount: user.annualIncome * 0.3,
          estimatedRate: '6.99% - 24.99%',
          term: '36-60 months',
          bestFor: 'Debt consolidation, home improvements'
        },
        {
          type: 'Auto Loan',
          maxAmount: user.annualIncome * 0.4,
          estimatedRate: '3.99% - 18.99%',
          term: '36-72 months',
          bestFor: 'Vehicle purchase or refinancing'
        }
      ],
      creditImprovement: [
        'Consider consolidating high-interest debt',
        'Set up automatic payments to avoid late fees',
        'Monitor your credit report regularly'
      ],
      personalizedTips: [
        `Based on your income of $${user.annualIncome.toLocaleString()}, you may qualify for loans up to $${(user.annualIncome * 0.4).toLocaleString()}`,
        'Your employment history looks stable, which helps with loan approval'
      ]
    };

    res.json({
      success: true,
      recommendations,
      loanHistory: loanHistory.map(loan => ({
        id: loan.id,
        type: loan.loanType,
        amount: loan.loanAmount,
        status: loan.status,
        date: loan.createdAt
      }))
    });

  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({
      message: 'Error generating recommendations',
      error: error.message
    });
  }
});

// PUBLIC Pre-Qualification Check (No Authentication Required)
// For users to check loan eligibility BEFORE signing up
router.post('/pre-qualify-public', async (req, res) => {
  try {
    const {
      annualIncome,
      monthlyDebts,
      employmentStatus,
      employmentLengthMonths,
      loanAmount,
      loanPurpose,
      downPayment,
      financialData
    } = req.body;

    // Validate required fields
    if (!annualIncome || !loanAmount) {
      return res.status(400).json({
        message: 'Annual income and loan amount are required'
      });
    }

    const loanAI = new LoanAI();
    const result = loanAI.preQualify({
      annualIncome,
      monthlyDebts: monthlyDebts || 0,
      employmentStatus: employmentStatus || 'salaried',
      employmentLengthMonths: employmentLengthMonths || 0,
      loanAmount,
      loanPurpose: loanPurpose || 'personal',
      downPayment: downPayment || 0,
      financialData: financialData || {}
    });

    res.json({
      success: true,
      preQualification: result,
      message: result.qualified 
        ? '🎉 You may qualify! Sign up to complete your application.' 
        : '💡 You may not qualify at this time, but we have other options. Talk to our AI assistant for personalized recommendations.',
      nextSteps: result.qualified 
        ? [
            'Create your free account',
            'Complete the full application',
            'Upload required documents',
            'Get approved in 24-48 hours'
          ]
        : [
            'Chat with our AI assistant for personalized advice',
            'Explore alternative loan products',
            'Learn how to improve your credit score',
            'Consider a co-signer or secured loan'
          ]
    });

  } catch (error) {
    console.error('Public pre-qualification error:', error);
    res.status(500).json({
      message: 'Error processing pre-qualification',
      error: error.message
    });
  }
});

module.exports = router;