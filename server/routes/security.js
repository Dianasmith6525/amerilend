const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const rateLimit = require('express-rate-limit');
const { authenticateToken, auditLog } = require('../middleware/auth');
const { User, SecurityLog, LoginAttempt } = require('../models');

// Advanced Security System
class SecurityManager {
    constructor() {
        this.suspiciousActivityThreshold = 5;
        this.maxFailedAttempts = 3;
        this.lockoutDuration = 15 * 60 * 1000; // 15 minutes
        this.fraudPatterns = {
            rapidRequests: { count: 10, window: 60000 }, // 10 requests in 1 minute
            multipleLocations: { distance: 1000 }, // 1000km apart
            unusualHours: { start: 2, end: 6 }, // 2 AM to 6 AM
            deviceFingerprinting: true
        };
    }

    // Two-Factor Authentication Setup
    async setupTwoFactor(userId) {
        try {
            const secret = speakeasy.generateSecret({
                name: `AmeriLend (${userId})`,
                issuer: 'AmeriLend'
            });

            // Store secret temporarily (user needs to verify before enabling)
            const user = await User.findByPk(userId);
            await user.update({
                tempTwoFactorSecret: secret.base32,
                twoFactorEnabled: false
            });

            // Generate QR code
            const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

            return {
                success: true,
                secret: secret.base32,
                qrCode: qrCodeUrl,
                backupCodes: this.generateBackupCodes()
            };
        } catch (error) {
            throw new Error(`2FA setup failed: ${error.message}`);
        }
    }

    // Verify and Enable 2FA
    async verifyTwoFactor(userId, token) {
        try {
            const user = await User.findByPk(userId);
            if (!user.tempTwoFactorSecret) {
                throw new Error('No 2FA setup in progress');
            }

            const verified = speakeasy.totp.verify({
                secret: user.tempTwoFactorSecret,
                encoding: 'base32',
                token: token,
                window: 2
            });

            if (verified) {
                await user.update({
                    twoFactorSecret: user.tempTwoFactorSecret,
                    tempTwoFactorSecret: null,
                    twoFactorEnabled: true
                });

                await this.logSecurityEvent(userId, 'TWO_FACTOR_ENABLED', 'User enabled 2FA');
                return { success: true, message: '2FA enabled successfully' };
            } else {
                throw new Error('Invalid verification code');
            }
        } catch (error) {
            await this.logSecurityEvent(userId, 'TWO_FACTOR_VERIFY_FAILED', error.message);
            throw error;
        }
    }

    // Fraud Detection Engine
    async detectFraud(userId, requestData) {
        const riskScore = await this.calculateRiskScore(userId, requestData);
        const fraudIndicators = await this.analyzePatterns(userId, requestData);
        
        const fraudAssessment = {
            riskScore,
            level: this.getRiskLevel(riskScore),
            indicators: fraudIndicators,
            recommended: this.getRecommendedAction(riskScore),
            timestamp: new Date()
        };

        // Log fraud assessment
        await this.logSecurityEvent(userId, 'FRAUD_ASSESSMENT', JSON.stringify(fraudAssessment));

        if (riskScore > 80) {
            await this.triggerFraudAlert(userId, fraudAssessment);
        }

        return fraudAssessment;
    }

    // Calculate Risk Score
    async calculateRiskScore(userId, requestData) {
        let score = 0;
        const factors = [];

        // Device fingerprinting
        const deviceScore = await this.analyzeDevice(userId, requestData.deviceInfo);
        score += deviceScore;
        if (deviceScore > 20) factors.push('Suspicious device');

        // Location analysis
        const locationScore = await this.analyzeLocation(userId, requestData.location);
        score += locationScore;
        if (locationScore > 15) factors.push('Unusual location');

        // Behavioral patterns
        const behaviorScore = await this.analyzeBehavior(userId, requestData);
        score += behaviorScore;
        if (behaviorScore > 20) factors.push('Anomalous behavior');

        // Transaction patterns
        const transactionScore = await this.analyzeTransactions(userId, requestData);
        score += transactionScore;
        if (transactionScore > 25) factors.push('Suspicious transaction pattern');

        // Time-based analysis
        const timeScore = this.analyzeTime(requestData.timestamp);
        score += timeScore;
        if (timeScore > 10) factors.push('Unusual time access');

        return Math.min(score, 100);
    }

    // Identity Verification System
    async verifyIdentity(userId, documents) {
        try {
            const verificationResult = {
                documentVerification: await this.verifyDocuments(documents),
                biometricVerification: await this.verifyBiometrics(documents),
                databaseCheck: await this.checkAgainstDatabases(userId, documents),
                overallScore: 0,
                status: 'pending'
            };

            // Calculate overall verification score
            const scores = [
                verificationResult.documentVerification.score,
                verificationResult.biometricVerification.score,
                verificationResult.databaseCheck.score
            ];
            verificationResult.overallScore = scores.reduce((a, b) => a + b, 0) / scores.length;

            // Determine status
            if (verificationResult.overallScore >= 90) {
                verificationResult.status = 'verified';
            } else if (verificationResult.overallScore >= 70) {
                verificationResult.status = 'manual_review';
            } else {
                verificationResult.status = 'rejected';
            }

            await this.logSecurityEvent(userId, 'IDENTITY_VERIFICATION', JSON.stringify(verificationResult));
            return verificationResult;

        } catch (error) {
            await this.logSecurityEvent(userId, 'IDENTITY_VERIFICATION_ERROR', error.message);
            throw error;
        }
    }

    // Enhanced Login Security
    async secureLogin(email, password, requestData) {
        try {
            const user = await User.findOne({ where: { email } });
            if (!user) {
                await this.logLoginAttempt(email, false, 'User not found', requestData);
                throw new Error('Invalid credentials');
            }

            // Check for account lockout
            const isLocked = await this.checkAccountLockout(user.id);
            if (isLocked) {
                throw new Error('Account temporarily locked due to suspicious activity');
            }

            // Verify password
            const passwordValid = await bcrypt.compare(password, user.password);
            if (!passwordValid) {
                await this.recordFailedAttempt(user.id, requestData);
                throw new Error('Invalid credentials');
            }

            // Fraud detection
            const fraudAssessment = await this.detectFraud(user.id, requestData);
            if (fraudAssessment.riskScore > 60) {
                if (user.twoFactorEnabled) {
                    return { requiresTwoFactor: true, userId: user.id, fraudAssessment };
                } else {
                    return { requiresAdditionalVerification: true, userId: user.id, fraudAssessment };
                }
            }

            // Generate secure session
            const sessionData = await this.generateSecureSession(user, requestData);
            await this.logLoginAttempt(email, true, 'Successful login', requestData);

            return { success: true, sessionData, user: this.sanitizeUser(user) };

        } catch (error) {
            await this.logSecurityEvent(null, 'LOGIN_ERROR', error.message);
            throw error;
        }
    }

    // Generate backup codes for 2FA
    generateBackupCodes() {
        const codes = [];
        for (let i = 0; i < 8; i++) {
            codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
        }
        return codes;
    }

    // Log security events
    async logSecurityEvent(userId, eventType, details) {
        try {
            await SecurityLog.create({
                userId,
                eventType,
                details,
                timestamp: new Date(),
                ipAddress: this.currentIP,
                userAgent: this.currentUserAgent
            });
        } catch (error) {
            console.error('Failed to log security event:', error);
        }
    }

    // Additional helper methods
    getRiskLevel(score) {
        if (score >= 80) return 'CRITICAL';
        if (score >= 60) return 'HIGH';
        if (score >= 40) return 'MEDIUM';
        if (score >= 20) return 'LOW';
        return 'MINIMAL';
    }

    getRecommendedAction(score) {
        if (score >= 80) return 'BLOCK_TRANSACTION';
        if (score >= 60) return 'REQUIRE_ADDITIONAL_AUTH';
        if (score >= 40) return 'MANUAL_REVIEW';
        if (score >= 20) return 'MONITOR';
        return 'ALLOW';
    }

    // Analyze device patterns
    async analyzeDevice(userId, deviceInfo) {
        // Device fingerprinting logic
        let score = 0;
        if (!deviceInfo) return 20;

        // Check against known devices
        const knownDevices = await this.getKnownDevices(userId);
        const deviceMatch = knownDevices.find(d => d.fingerprint === deviceInfo.fingerprint);
        
        if (!deviceMatch) score += 25;
        if (deviceInfo.isTor) score += 40;
        if (deviceInfo.isVPN) score += 20;
        if (deviceInfo.isEmulator) score += 30;

        return Math.min(score, 50);
    }

    // Analyze location patterns
    async analyzeLocation(userId, location) {
        let score = 0;
        if (!location) return 15;

        const recentLocations = await this.getRecentLocations(userId);
        if (recentLocations.length > 0) {
            const distances = recentLocations.map(loc => 
                this.calculateDistance(location, loc)
            );
            const minDistance = Math.min(...distances);
            
            if (minDistance > 1000) score += 30; // 1000km+ away
            if (minDistance > 500) score += 15;  // 500km+ away
        }

        return Math.min(score, 30);
    }

    // Mock implementations for helper methods
    async getKnownDevices(userId) { return []; }
    async getRecentLocations(userId) { return []; }
    calculateDistance(loc1, loc2) { return 0; }
    async analyzeBehavior(userId, data) { return 0; }
    async analyzeTransactions(userId, data) { return 0; }
    analyzeTime(timestamp) { 
        const hour = new Date(timestamp).getHours();
        return (hour >= 2 && hour <= 6) ? 15 : 0;
    }
    async verifyDocuments(docs) { return { score: 85, status: 'verified' }; }
    async verifyBiometrics(docs) { return { score: 90, status: 'verified' }; }
    async checkAgainstDatabases(userId, docs) { return { score: 95, status: 'clear' }; }
    async checkAccountLockout(userId) { return false; }
    async recordFailedAttempt(userId, data) { }
    async logLoginAttempt(email, success, reason, data) { }
    async generateSecureSession(user, data) { return { token: 'secure_token' }; }
    sanitizeUser(user) { 
        const { password, twoFactorSecret, ...safe } = user.toJSON();
        return safe;
    }
    async triggerFraudAlert(userId, assessment) {
        console.log(`🚨 FRAUD ALERT for user ${userId}:`, assessment);
    }
}

const securityManager = new SecurityManager();

// Rate limiting for security endpoints
const securityLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs
    message: 'Too many security requests, please try again later.'
});

// Routes

// Setup 2FA
router.post('/setup-2fa', authenticateToken, securityLimiter, async (req, res) => {
    try {
        const result = await securityManager.setupTwoFactor(req.user.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Verify 2FA setup
router.post('/verify-2fa', authenticateToken, securityLimiter, async (req, res) => {
    try {
        const { token } = req.body;
        const result = await securityManager.verifyTwoFactor(req.user.id, token);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Enhanced login with fraud detection
router.post('/secure-login', securityLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;
        const requestData = {
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            timestamp: new Date(),
            deviceInfo: req.body.deviceInfo,
            location: req.body.location
        };

        // Set context for security manager
        securityManager.currentIP = req.ip;
        securityManager.currentUserAgent = req.get('User-Agent');

        const result = await securityManager.secureLogin(email, password, requestData);
        res.json(result);
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
});

// Identity verification
router.post('/verify-identity', authenticateToken, async (req, res) => {
    try {
        const { documents } = req.body;
        const result = await securityManager.verifyIdentity(req.user.id, documents);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Fraud assessment
router.post('/fraud-check', authenticateToken, async (req, res) => {
    try {
        const requestData = {
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            timestamp: new Date(),
            ...req.body
        };
        
        const assessment = await securityManager.detectFraud(req.user.id, requestData);
        res.json(assessment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Security logs
router.get('/security-logs', authenticateToken, async (req, res) => {
    try {
        const logs = await SecurityLog.findAll({
            where: { userId: req.user.id },
            order: [['timestamp', 'DESC']],
            limit: 50
        });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Security settings
router.get('/security-settings', authenticateToken, async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        const settings = {
            twoFactorEnabled: user.twoFactorEnabled,
            identityVerified: user.identityVerified,
            securityLevel: user.securityLevel || 'basic',
            lastSecurityUpdate: user.updatedAt
        };
        res.json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Disable 2FA
router.post('/disable-2fa', authenticateToken, securityLimiter, async (req, res) => {
    try {
        const { password, token } = req.body;
        const user = await User.findByPk(req.user.id);
        
        // Verify password
        const passwordValid = await bcrypt.compare(password, user.password);
        if (!passwordValid) {
            throw new Error('Invalid password');
        }

        // Verify 2FA token
        const verified = speakeasy.totp.verify({
            secret: user.twoFactorSecret,
            encoding: 'base32',
            token: token,
            window: 2
        });

        if (!verified) {
            throw new Error('Invalid 2FA token');
        }

        await user.update({
            twoFactorEnabled: false,
            twoFactorSecret: null
        });

        await securityManager.logSecurityEvent(req.user.id, 'TWO_FACTOR_DISABLED', 'User disabled 2FA');
        res.json({ success: true, message: '2FA disabled successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;