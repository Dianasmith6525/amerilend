const express = require('express');
const router = express.Router();
const { authenticateToken, auditLog } = require('../middleware/auth');
const { User, LoanApplication, Loan, SecurityLog } = require('../models');

// Gamification System
class GamificationEngine {
    constructor() {
        this.achievements = this.initializeAchievements();
        this.challenges = this.initializeChallenges();
        this.creditTiers = this.initializeCreditTiers();
        this.rewardMultipliers = {
            firstTime: 2.0,
            consecutive: 1.5,
            perfectScore: 3.0,
            referral: 2.5
        };
    }

    // Initialize achievement system
    initializeAchievements() {
        return {
            // Credit Score Achievements
            credit_improver: {
                id: 'credit_improver',
                name: 'Credit Improver',
                description: 'Improved credit score by 50 points',
                icon: '📈',
                category: 'credit',
                points: 500,
                badge: 'bronze',
                criteria: { creditImprovement: 50 }
            },
            credit_champion: {
                id: 'credit_champion',
                name: 'Credit Champion',
                description: 'Achieved excellent credit score (750+)',
                icon: '👑',
                category: 'credit',
                points: 1000,
                badge: 'gold',
                criteria: { creditScore: 750 }
            },
            
            // Financial Health Achievements
            saver: {
                id: 'saver',
                name: 'Smart Saver',
                description: 'Maintained emergency fund for 6 months',
                icon: '🏦',
                category: 'savings',
                points: 300,
                badge: 'silver',
                criteria: { emergencyFund: 6 }
            },
            debt_crusher: {
                id: 'debt_crusher',
                name: 'Debt Crusher',
                description: 'Reduced total debt by 25%',
                icon: '💥',
                category: 'debt',
                points: 750,
                badge: 'gold',
                criteria: { debtReduction: 0.25 }
            },
            
            // Education Achievements
            financial_scholar: {
                id: 'financial_scholar',
                name: 'Financial Scholar',
                description: 'Completed 10 financial education modules',
                icon: '🎓',
                category: 'education',
                points: 400,
                badge: 'bronze',
                criteria: { modulesCompleted: 10 }
            },
            quiz_master: {
                id: 'quiz_master',
                name: 'Quiz Master',
                description: 'Scored 100% on 5 financial quizzes',
                icon: '🧠',
                category: 'education',
                points: 600,
                badge: 'silver',
                criteria: { perfectQuizzes: 5 }
            },
            
            // Platform Engagement
            early_adopter: {
                id: 'early_adopter',
                name: 'Early Adopter',
                description: 'One of the first 100 users on the platform',
                icon: '🌟',
                category: 'platform',
                points: 1200,
                badge: 'platinum',
                criteria: { userRank: 100 }
            },
            referral_champion: {
                id: 'referral_champion',
                name: 'Referral Champion',
                description: 'Successfully referred 5 friends',
                icon: '🤝',
                category: 'referral',
                points: 800,
                badge: 'gold',
                criteria: { referrals: 5 }
            },
            
            // Loan Management
            responsible_borrower: {
                id: 'responsible_borrower',
                name: 'Responsible Borrower',
                description: 'Made 12 consecutive on-time payments',
                icon: '⏰',
                category: 'payments',
                points: 900,
                badge: 'gold',
                criteria: { consecutivePayments: 12 }
            },
            loan_graduate: {
                id: 'loan_graduate',
                name: 'Loan Graduate',
                description: 'Successfully paid off your first loan',
                icon: '🎉',
                category: 'payments',
                points: 1500,
                badge: 'platinum',
                criteria: { loansCompleted: 1 }
            }
        };
    }

    // Initialize challenge system
    initializeChallenges() {
        return {
            weekly: [
                {
                    id: 'budget_tracker',
                    name: 'Budget Tracker',
                    description: 'Track your expenses for 7 consecutive days',
                    duration: 7,
                    points: 150,
                    icon: '📊',
                    difficulty: 'easy'
                },
                {
                    id: 'savings_goal',
                    name: 'Savings Challenge',
                    description: 'Save $50 this week',
                    duration: 7,
                    points: 200,
                    icon: '💰',
                    difficulty: 'medium'
                }
            ],
            monthly: [
                {
                    id: 'debt_reduction',
                    name: 'Debt Reduction',
                    description: 'Reduce total debt by 5% this month',
                    duration: 30,
                    points: 500,
                    icon: '📉',
                    difficulty: 'hard'
                },
                {
                    id: 'credit_monitoring',
                    name: 'Credit Monitor',
                    description: 'Check credit report 3 times this month',
                    duration: 30,
                    points: 300,
                    icon: '🔍',
                    difficulty: 'medium'
                }
            ],
            seasonal: [
                {
                    id: 'tax_prep',
                    name: 'Tax Preparation',
                    description: 'Complete tax preparation course',
                    duration: 90,
                    points: 800,
                    icon: '📋',
                    difficulty: 'hard'
                }
            ]
        };
    }

    // Initialize credit tier system
    initializeCreditTiers() {
        return {
            poor: { min: 300, max: 579, name: 'Building Credit', color: '#f44336', multiplier: 1.5 },
            fair: { min: 580, max: 669, name: 'Fair Credit', color: '#ff9800', multiplier: 1.3 },
            good: { min: 670, max: 739, name: 'Good Credit', color: '#2196f3', multiplier: 1.2 },
            very_good: { min: 740, max: 799, name: 'Very Good Credit', color: '#4caf50', multiplier: 1.1 },
            excellent: { min: 800, max: 850, name: 'Excellent Credit', color: '#9c27b0', multiplier: 1.0 }
        };
    }

    // Calculate comprehensive financial health score
    async calculateFinancialHealth(userId) {
        try {
            const user = await User.findByPk(userId);
            const loans = await Loan.findAll({ where: { user_id: userId } });
            const applications = await LoanApplication.findAll({ where: { user_id: userId } });

            const healthFactors = {
                creditScore: this.calculateCreditFactor(user.creditScore),
                debtToIncome: this.calculateDebtToIncomeFactor(user.income, user.totalDebt),
                paymentHistory: await this.calculatePaymentHistoryFactor(loans),
                creditUtilization: this.calculateCreditUtilizationFactor(user.creditLimit, user.creditUsed),
                accountAge: this.calculateAccountAgeFactor(user.createdAt),
                creditMix: this.calculateCreditMixFactor(loans),
                recentInquiries: this.calculateInquiriesFactor(applications)
            };

            const weights = {
                creditScore: 0.35,
                paymentHistory: 0.35,
                creditUtilization: 0.15,
                debtToIncome: 0.10,
                accountAge: 0.03,
                creditMix: 0.02
            };

            let healthScore = 0;
            for (const [factor, value] of Object.entries(healthFactors)) {
                if (weights[factor]) {
                    healthScore += value * weights[factor];
                }
            }

            const finalScore = Math.round(healthScore * 100);
            const tier = this.getHealthTier(finalScore);

            return {
                score: finalScore,
                tier: tier,
                factors: healthFactors,
                recommendations: this.generateRecommendations(healthFactors),
                improvement: this.calculateImprovement(userId, finalScore)
            };

        } catch (error) {
            throw new Error(`Financial health calculation failed: ${error.message}`);
        }
    }

    // Award achievement to user
    async awardAchievement(userId, achievementId) {
        try {
            const achievement = this.achievements[achievementId];
            if (!achievement) {
                throw new Error('Achievement not found');
            }

            const user = await User.findByPk(userId);
            const currentAchievements = user.achievements || [];
            
            if (currentAchievements.includes(achievementId)) {
                return { already_earned: true, achievement };
            }

            // Award achievement
            const updatedAchievements = [...currentAchievements, achievementId];
            const newPoints = (user.gamificationPoints || 0) + achievement.points;

            await user.update({
                achievements: updatedAchievements,
                gamificationPoints: newPoints
            });

            // Check for tier upgrade
            const newTier = this.calculateUserTier(newPoints);
            if (newTier !== user.gamificationTier) {
                await user.update({ gamificationTier: newTier });
            }

            return {
                success: true,
                achievement,
                newPoints,
                newTier,
                totalAchievements: updatedAchievements.length
            };

        } catch (error) {
            throw new Error(`Achievement award failed: ${error.message}`);
        }
    }

    // Check and award eligible achievements
    async checkAchievements(userId) {
        try {
            const user = await User.findByPk(userId);
            const loans = await Loan.findAll({ where: { user_id: userId } });
            const newAchievements = [];

            for (const [id, achievement] of Object.entries(this.achievements)) {
                if (user.achievements?.includes(id)) continue;

                const eligible = await this.checkAchievementCriteria(user, loans, achievement);
                if (eligible) {
                    const result = await this.awardAchievement(userId, id);
                    if (result.success) {
                        newAchievements.push(result);
                    }
                }
            }

            return newAchievements;

        } catch (error) {
            throw new Error(`Achievement check failed: ${error.message}`);
        }
    }

    // Generate personalized challenges
    async generatePersonalizedChallenges(userId) {
        try {
            const user = await User.findByPk(userId);
            const healthScore = await this.calculateFinancialHealth(userId);
            const personalizedChallenges = [];

            // Select challenges based on user's financial health areas needing improvement
            if (healthScore.factors.creditScore < 0.7) {
                personalizedChallenges.push({
                    id: 'improve_credit',
                    name: 'Credit Boost Challenge',
                    description: 'Take 3 actions to improve your credit score this month',
                    points: 400,
                    duration: 30,
                    icon: '📈',
                    difficulty: 'medium',
                    category: 'credit'
                });
            }

            if (healthScore.factors.debtToIncome < 0.6) {
                personalizedChallenges.push({
                    id: 'debt_paydown',
                    name: 'Debt Paydown Sprint',
                    description: 'Make an extra payment toward your highest interest debt',
                    points: 300,
                    duration: 7,
                    icon: '💪',
                    difficulty: 'hard',
                    category: 'debt'
                });
            }

            return personalizedChallenges;

        } catch (error) {
            throw new Error(`Challenge generation failed: ${error.message}`);
        }
    }

    // Calculate leaderboard
    async calculateLeaderboard(timeframe = 'monthly') {
        try {
            const users = await User.findAll({
                attributes: ['id', 'firstName', 'lastName', 'gamificationPoints', 'gamificationTier', 'achievements'],
                where: { isActive: true },
                order: [['gamificationPoints', 'DESC']],
                limit: 100
            });

            return users.map((user, index) => ({
                rank: index + 1,
                userId: user.id,
                name: `${user.firstName} ${user.lastName[0]}.`,
                points: user.gamificationPoints || 0,
                tier: user.gamificationTier || 'bronze',
                achievementCount: user.achievements?.length || 0,
                badge: this.getUserBadge(user.gamificationPoints)
            }));

        } catch (error) {
            throw new Error(`Leaderboard calculation failed: ${error.message}`);
        }
    }

    // Helper methods
    calculateCreditFactor(score) {
        if (!score || score < 300) return 0;
        return Math.min((score - 300) / 550, 1);
    }

    calculateDebtToIncomeFactor(income, debt) {
        if (!income || income <= 0) return 0;
        const ratio = debt / income;
        return Math.max(1 - (ratio / 0.4), 0); // 40% DTI = 0 score
    }

    async calculatePaymentHistoryFactor(loans) {
        let totalPayments = 0;
        let onTimePayments = 0;

        for (const loan of loans) {
            // Mock payment history calculation
            totalPayments += 12; // Assume 12 payments per loan
            onTimePayments += 11; // Assume 11 on-time payments
        }

        return totalPayments > 0 ? onTimePayments / totalPayments : 1;
    }

    calculateCreditUtilizationFactor(limit, used) {
        if (!limit || limit <= 0) return 0.5;
        const utilization = used / limit;
        return Math.max(1 - (utilization / 0.3), 0); // 30% utilization = 0 score
    }

    calculateAccountAgeFactor(createdAt) {
        const monthsOld = (Date.now() - new Date(createdAt)) / (1000 * 60 * 60 * 24 * 30);
        return Math.min(monthsOld / 60, 1); // 5 years = perfect score
    }

    calculateCreditMixFactor(loans) {
        const types = new Set(loans.map(loan => loan.loanType || 'personal'));
        return Math.min(types.size / 3, 1); // 3+ types = perfect score
    }

    calculateInquiriesFactor(applications) {
        const recentApplications = applications.filter(app => 
            (Date.now() - new Date(app.createdAt)) < (1000 * 60 * 60 * 24 * 90)
        );
        return Math.max(1 - (recentApplications.length / 5), 0);
    }

    getHealthTier(score) {
        if (score >= 90) return 'excellent';
        if (score >= 80) return 'very_good';
        if (score >= 70) return 'good';
        if (score >= 60) return 'fair';
        return 'needs_improvement';
    }

    generateRecommendations(factors) {
        const recommendations = [];

        if (factors.creditScore < 0.7) {
            recommendations.push({
                category: 'Credit Score',
                action: 'Pay down credit card balances and avoid new inquiries',
                impact: 'high',
                timeframe: '3-6 months'
            });
        }

        if (factors.debtToIncome > 0.3) {
            recommendations.push({
                category: 'Debt Management',
                action: 'Create a debt payoff plan focusing on high-interest debt first',
                impact: 'high',
                timeframe: '6-12 months'
            });
        }

        if (factors.creditUtilization > 0.3) {
            recommendations.push({
                category: 'Credit Utilization',
                action: 'Keep credit card balances below 30% of limits',
                impact: 'medium',
                timeframe: '1-3 months'
            });
        }

        return recommendations;
    }

    calculateImprovement(userId, currentScore) {
        // Mock improvement calculation
        return {
            lastMonth: Math.floor(Math.random() * 10) - 5,
            last3Months: Math.floor(Math.random() * 20) - 10,
            trend: 'improving'
        };
    }

    async checkAchievementCriteria(user, loans, achievement) {
        const criteria = achievement.criteria;

        // Check different types of criteria
        if (criteria.creditScore && user.creditScore >= criteria.creditScore) return true;
        if (criteria.loansCompleted && loans.filter(l => l.status === 'completed').length >= criteria.loansCompleted) return true;
        if (criteria.referrals && (user.referrals || 0) >= criteria.referrals) return true;
        
        return false;
    }

    calculateUserTier(points) {
        if (points >= 5000) return 'platinum';
        if (points >= 2000) return 'gold';
        if (points >= 500) return 'silver';
        return 'bronze';
    }

    getUserBadge(points) {
        if (points >= 10000) return '🏆';
        if (points >= 5000) return '🥇';
        if (points >= 2000) return '🥈';
        if (points >= 500) return '🥉';
        return '🌟';
    }
}

const gamificationEngine = new GamificationEngine();

// Routes

// Get user gamification dashboard
router.get('/dashboard', authenticateToken, async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        const financialHealth = await gamificationEngine.calculateFinancialHealth(req.user.id);
        const personalizedChallenges = await gamificationEngine.generatePersonalizedChallenges(req.user.id);
        
        const dashboard = {
            user: {
                points: user.gamificationPoints || 0,
                tier: user.gamificationTier || 'bronze',
                achievements: user.achievements || [],
                level: Math.floor((user.gamificationPoints || 0) / 100) + 1
            },
            financialHealth,
            challenges: personalizedChallenges,
            recentAchievements: (user.achievements || []).slice(-3).map(id => gamificationEngine.achievements[id])
        };

        res.json(dashboard);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get financial health score
router.get('/financial-health', authenticateToken, async (req, res) => {
    try {
        const healthData = await gamificationEngine.calculateFinancialHealth(req.user.id);
        res.json(healthData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get achievements
router.get('/achievements', authenticateToken, async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        const userAchievements = user.achievements || [];
        
        const achievementData = Object.values(gamificationEngine.achievements).map(achievement => ({
            ...achievement,
            earned: userAchievements.includes(achievement.id),
            earnedDate: userAchievements.includes(achievement.id) ? new Date() : null
        }));

        res.json({
            achievements: achievementData,
            totalEarned: userAchievements.length,
            totalPoints: userAchievements.reduce((sum, id) => sum + (gamificationEngine.achievements[id]?.points || 0), 0)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Check for new achievements
router.post('/check-achievements', authenticateToken, async (req, res) => {
    try {
        const newAchievements = await gamificationEngine.checkAchievements(req.user.id);
        res.json({
            newAchievements,
            count: newAchievements.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get challenges
router.get('/challenges', authenticateToken, async (req, res) => {
    try {
        const personalizedChallenges = await gamificationEngine.generatePersonalizedChallenges(req.user.id);
        const allChallenges = {
            personalized: personalizedChallenges,
            weekly: gamificationEngine.challenges.weekly,
            monthly: gamificationEngine.challenges.monthly,
            seasonal: gamificationEngine.challenges.seasonal
        };

        res.json(allChallenges);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Complete challenge
router.post('/challenges/:challengeId/complete', authenticateToken, async (req, res) => {
    try {
        const { challengeId } = req.params;
        const user = await User.findByPk(req.user.id);
        
        // Find challenge
        let challenge = null;
        for (const category of Object.values(gamificationEngine.challenges)) {
            challenge = category.find(c => c.id === challengeId);
            if (challenge) break;
        }

        if (!challenge) {
            return res.status(404).json({ error: 'Challenge not found' });
        }

        // Award points
        const newPoints = (user.gamificationPoints || 0) + challenge.points;
        await user.update({ gamificationPoints: newPoints });

        // Check for new achievements
        const newAchievements = await gamificationEngine.checkAchievements(req.user.id);

        res.json({
            success: true,
            pointsEarned: challenge.points,
            newPoints,
            newAchievements
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get leaderboard
router.get('/leaderboard', authenticateToken, async (req, res) => {
    try {
        const { timeframe = 'monthly' } = req.query;
        const leaderboard = await gamificationEngine.calculateLeaderboard(timeframe);
        
        // Find user's position
        const userPosition = leaderboard.findIndex(entry => entry.userId === req.user.id) + 1;

        res.json({
            leaderboard: leaderboard.slice(0, 50), // Top 50
            userPosition,
            totalUsers: leaderboard.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get referral program info
router.get('/referrals', authenticateToken, async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        const referralCode = user.referralCode || `AMR${user.id.slice(0, 8).toUpperCase()}`;
        
        res.json({
            referralCode,
            referralsCount: user.referrals || 0,
            pointsEarned: (user.referrals || 0) * 500,
            nextReward: {
                threshold: Math.ceil((user.referrals || 0) / 5) * 5,
                points: 1000,
                description: 'Referral Champion Achievement'
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Process referral
router.post('/referrals/claim', authenticateToken, async (req, res) => {
    try {
        const { referralCode } = req.body;
        
        // Find referrer
        const referrer = await User.findOne({ where: { referralCode } });
        if (!referrer) {
            return res.status(404).json({ error: 'Invalid referral code' });
        }

        if (referrer.id === req.user.id) {
            return res.status(400).json({ error: 'Cannot refer yourself' });
        }

        // Award referral points
        const referralPoints = 500;
        await referrer.update({
            referrals: (referrer.referrals || 0) + 1,
            gamificationPoints: (referrer.gamificationPoints || 0) + referralPoints
        });

        // Award new user bonus
        const user = await User.findByPk(req.user.id);
        await user.update({
            gamificationPoints: (user.gamificationPoints || 0) + 250,
            referredBy: referrer.id
        });

        res.json({
            success: true,
            referrerReward: referralPoints,
            newUserReward: 250
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;