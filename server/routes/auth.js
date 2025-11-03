const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const { validateRegistration, validateLogin, handleValidationErrors } = require('../middleware/validation');
const { authenticateToken, auditLog } = require('../middleware/auth');
const emailService = require('../services/emailService');
const TwilioSMSService = require('../services/twilio-sms');
const LogSanitizer = require('../utils/logSanitizer');

const router = express.Router();
const smsService = new TwilioSMSService();

// Register new user
router.post('/register', 
  validateRegistration, 
  handleValidationErrors,
  auditLog('CREATE', 'User'),
  async (req, res) => {
    try {
      const {
        firstName,
        lastName,
        email,
        password,
        phone,
        ssn,
        dateOfBirth,
        address,
        employmentStatus,
        annualIncome,
        verificationMethod = 'email' // Default to email if not specified
      } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          message: 'User with this email already exists'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

      // Generate verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      
      // Generate phone verification code (6-digit)
      const phoneVerificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const phoneVerificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Create user
      const user = await User.create({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        phone,
        ssn,
        dateOfBirth,
        address,
        employmentStatus,
        annualIncome,
        verificationToken,
        phoneVerificationCode,
        phoneVerificationExpires,
        verificationMethod
      });

      // Send verification based on chosen method
      let verificationMessage = '';
      
      if (verificationMethod === 'email' || verificationMethod === 'both') {
        try {
          const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
          await emailService.sendVerificationEmail(email, firstName, verificationUrl);
          LogSanitizer.log('📧 Verification email sent', { email });
          verificationMessage = 'Please check your email to verify your account.';
        } catch (emailError) {
          LogSanitizer.logError('Failed to send verification email', emailError, { email });
        }
      }
      
      if (verificationMethod === 'phone' || verificationMethod === 'both') {
        try {
          await smsService.sendSMS(phone, 'verification', {
            code: phoneVerificationCode,
            firstName
          });
          LogSanitizer.log('📱 Verification SMS sent', { phone: phone.substring(0, 5) + '***' });
          verificationMessage = verificationMessage 
            ? 'Please check your email and phone for verification.' 
            : 'Please check your phone for a verification code.';
        } catch (smsError) {
          LogSanitizer.logError('Failed to send verification SMS', smsError, { phone: phone.substring(0, 5) + '***' });
        }
      }
      
      res.status(201).json({
        message: `User registered successfully. ${verificationMessage}`,
        userId: user.id,
        verificationMethod
      });
    } catch (error) {
      LogSanitizer.logError('Registration error', error, { email: req.body.email });
      res.status(500).json({
        message: 'Error creating user account'
      });
    }
  }
);

// Login
router.post('/login', 
  validateLogin, 
  handleValidationErrors,
  auditLog('LOGIN', 'User'),
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({
          message: 'Invalid email or password'
        });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          message: 'Invalid email or password'
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          message: 'Account is deactivated. Please contact support.'
        });
      }

      // Check verification based on chosen method
      const needsEmailVerification = (user.verificationMethod === 'email' || user.verificationMethod === 'both') && !user.emailVerified;
      const needsPhoneVerification = (user.verificationMethod === 'phone' || user.verificationMethod === 'both') && !user.phoneVerified;
      
      if (needsEmailVerification || needsPhoneVerification) {
        let message = 'Please verify your account before logging in. ';
        if (needsEmailVerification && needsPhoneVerification) {
          message += 'Check your email and phone for verification instructions.';
        } else if (needsEmailVerification) {
          message += 'Check your email for the verification link.';
        } else {
          message += 'Check your phone for the verification code.';
        }
        
        return res.status(403).json({
          message,
          requiresVerification: true,
          verificationMethod: user.verificationMethod,
          emailVerified: user.emailVerified,
          phoneVerified: user.phoneVerified,
          email: user.email,
          phone: user.phone
        });
      }

      // Update last login
      await user.update({ lastLogin: new Date() });

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email, 
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '24h' }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      LogSanitizer.logError('Login error', error, { email: req.body.email });
      res.status(500).json({
        message: 'Error during login'
      });
    }
  }
);

// Verify email
router.post('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ 
      where: { verificationToken: token } 
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid verification token'
      });
    }

    // Update email verification status
    const updates = {
      emailVerified: true,
      verificationToken: null
    };
    
    // If user only chose email verification, mark as fully verified
    if (user.verificationMethod === 'email') {
      updates.isVerified = true;
    } else if (user.verificationMethod === 'both' && user.phoneVerified) {
      // If both methods required and phone is already verified
      updates.isVerified = true;
    }

    await user.update(updates);

    res.json({
      message: 'Email verified successfully',
      isFullyVerified: updates.isVerified || false
    });
  } catch (error) {
    LogSanitizer.logError('Email verification error', error, { token: req.query.token?.substring(0, 10) });
    res.status(500).json({
      message: 'Error verifying email'
    });
  }
});

// Verify phone
router.post('/verify-phone', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        message: 'Email and verification code are required'
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    // Check if code matches and hasn't expired
    if (user.phoneVerificationCode !== code) {
      return res.status(400).json({
        message: 'Invalid verification code'
      });
    }

    if (new Date() > user.phoneVerificationExpires) {
      return res.status(400).json({
        message: 'Verification code has expired. Please request a new one.'
      });
    }

    // Update phone verification status
    const updates = {
      phoneVerified: true,
      phoneVerificationCode: null,
      phoneVerificationExpires: null
    };
    
    // If user only chose phone verification, mark as fully verified
    if (user.verificationMethod === 'phone') {
      updates.isVerified = true;
    } else if (user.verificationMethod === 'both' && user.emailVerified) {
      // If both methods required and email is already verified
      updates.isVerified = true;
    }

    await user.update(updates);

    res.json({
      message: 'Phone verified successfully',
      isFullyVerified: updates.isVerified || false
    });
  } catch (error) {
    LogSanitizer.logError('Phone verification error', error, { email: req.body.email });
    res.status(500).json({
      message: 'Error verifying phone'
    });
  }
});

// Resend verification
router.post('/resend-verification', async (req, res) => {
  try {
    const { email, method } = req.body; // method can be 'email', 'phone', or 'both'

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      // Don't reveal if email exists
      return res.json({
        message: 'If an account with that email exists and is unverified, we have sent verification instructions.'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: 'This account is already verified. You can log in now.'
      });
    }

    const resendMethod = method || user.verificationMethod;
    let successMessage = '';

    // Resend email verification
    if (resendMethod === 'email' || resendMethod === 'both') {
      if (!user.emailVerified) {
        const verificationToken = crypto.randomBytes(32).toString('hex');
        await user.update({ verificationToken });

        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
        await emailService.sendVerificationEmail(user.email, user.firstName, verificationUrl);
        
        successMessage = 'Verification email sent. ';
      }
    }

    // Resend phone verification
    if (resendMethod === 'phone' || resendMethod === 'both') {
      if (!user.phoneVerified) {
        const phoneVerificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const phoneVerificationExpires = new Date(Date.now() + 15 * 60 * 1000);

        await user.update({ phoneVerificationCode, phoneVerificationExpires });

        await smsService.sendSMS(user.phone, 'verification', {
          code: phoneVerificationCode,
          firstName: user.firstName
        });
        
        successMessage += 'Verification code sent to your phone.';
      }
    }

    res.json({
      message: successMessage || 'Verification instructions sent successfully.'
    });
  } catch (error) {
    LogSanitizer.logError('Resend verification error', error, { email: req.body.email });
    res.status(500).json({
      message: 'Error sending verification'
    });
  }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if email exists
      return res.json({
        message: 'If an account with that email exists, we have sent a password reset link.'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await user.update({
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetExpires
    });

    // TODO: Send password reset email

    res.json({
      message: 'If an account with that email exists, we have sent a password reset link.'
    });
  } catch (error) {
    LogSanitizer.logError('Forgot password error', error, { email: req.body.email });
    res.status(500).json({
      message: 'Error processing password reset request'
    });
  }
});

// Reset password
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      });
    }

    const user = await User.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: {
          [require('sequelize').Op.gt]: new Date()
        }
      }
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired reset token'
      });
    }

    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    await user.update({
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null
    });

    res.json({
      message: 'Password reset successfully'
    });
  } catch (error) {
    LogSanitizer.logError('Reset password error', error, { token: req.body.token?.substring(0, 10) });
    res.status(500).json({
      message: 'Error resetting password'
    });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'ssn', 'verificationToken', 'resetPasswordToken'] }
    });

    res.json(user);
  } catch (error) {
    LogSanitizer.logError('Profile fetch error', error, { userId: req.user?.id });
    res.status(500).json({
      message: 'Error fetching profile'
    });
  }
});

// Logout (client-side token removal, but log the action)
router.post('/logout', 
  authenticateToken,
  auditLog('LOGOUT', 'User'),
  (req, res) => {
    res.json({
      message: 'Logged out successfully'
    });
  }
);

module.exports = router;