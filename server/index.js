const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Validate JWT Secret exists
if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET environment variable is not set!');
  process.exit(1);
}

// Utility function for secure JWT signing
const signToken = (payload, expiresIn = '24h') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

// Utility function for secure JWT verification
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: (process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000,
  max: process.env.RATE_LIMIT_MAX_REQUESTS || 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS configuration
// ✅ SECURITY FIX: Load CORS origins from environment variables
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? (process.env.CORS_ORIGINS || 'https://amerilend.com').split(',')
  : ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Static files
app.use(express.static(path.join(__dirname, '..')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'AmeriLend API is running',
    timestamp: new Date().toISOString()
  });
});

// Temporary mock routes for development
app.get('/api/auth/user', (req, res) => {
  res.json({ message: 'Auth endpoint working - database connection needed' });
});

app.get('/api/loans', (req, res) => {
  res.json({ message: 'Loans endpoint working - database connection needed' });
});

// Start server function
async function startServer() {
  try {
    console.log('🚀 Starting AmeriLend server...');
    
    // Enhanced error handling wrapper
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      if (error.code === 'EADDRINUSE') {
        console.log('🔄 Port is in use, attempting graceful restart...');
        setTimeout(() => {
          process.exit(1); // Let the crash-resistant manager handle restart
        }, 1000);
      } else if (error.code !== 'ECONNRESET' && error.code !== 'EPIPE') {
        // Only exit for serious errors, ignore connection resets
        setTimeout(() => process.exit(1), 1000);
      }
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.warn('⚠️ Unhandled Rejection at:', promise, 'reason:', reason);
      // Don't exit for unhandled rejections - just log them
    });
    
    // Try to connect to database
    let dbConnected = false;
    try {
      const { sequelize } = require('./models');
      await sequelize.authenticate();
      console.log('✅ Database connected successfully');
      dbConnected = true;
      
      // Import and use actual routes (with error handling)
      try {
        console.log('📦 Loading routes...');
        const authRoutes = require('./routes/auth');
        console.log('  ✓ auth routes loaded');
        const loanRoutes = require('./routes/loans');
        console.log('  ✓ loan routes loaded');
        const userRoutes = require('./routes/users');
        console.log('  ✓ user routes loaded');
        const adminRoutes = require('./routes/admin');
        console.log('  ✓ admin routes loaded');
        const verificationRoutes = require('./routes/verification');
        console.log('  ✓ verification routes loaded');
        
        // Load AI routes first (they don't depend on payment systems)
        const aiRoutes = require('./routes/ai');
        console.log('  ✓ AI routes loaded');
        const chatbotRoutes = require('./routes/chatbot');
        console.log('  ✓ chatbot routes loaded');
        const analyticsRoutes = require('./routes/analytics');
        console.log('  ✓ analytics routes loaded');
        const securityRoutes = require('./routes/security');
        console.log('  ✓ security routes loaded');
        const communicationRoutes = require('./routes/communication');
        console.log('  ✓ communication routes loaded');
        
        // Load payment routes (Authorize.Net only)
        try {
          const paymentRoutes = require('./routes/payments');
          console.log('  ✓ payment routes loaded');
          app.use('/api/payments', paymentRoutes);
        } catch (paymentError) {
          console.log('  ⚠️ payment routes skipped (Authorize.Net not configured)');
        }
        
        // Load processing fee routes
        try {
          const processingFeeRoutes = require('./routes/processing-fees');
          console.log('  ✓ processing fee routes loaded');
          app.use('/api/processing-fees', processingFeeRoutes);
        } catch (processingFeeError) {
          console.log('  ⚠️ processing fee routes skipped:', processingFeeError.message);
        }
        
        const bankAccountRoutes = require('./routes/bankAccounts-simple');
        console.log('  ✓ bank account routes loaded');
        
        app.use('/api/auth', authRoutes);
        app.use('/api/loans', loanRoutes);
        app.use('/api/users', userRoutes);
        app.use('/api/admin', adminRoutes);
        app.use('/api/verification', verificationRoutes);
        app.use('/api/bank-accounts', bankAccountRoutes);
        app.use('/api/ai', aiRoutes);
        app.use('/api/chatbot', chatbotRoutes);
        app.use('/api/analytics', analyticsRoutes);
        app.use('/api/security', securityRoutes);
        app.use('/api/communication', communicationRoutes);
        console.log('✅ All routes registered');
      } catch (routeError) {
        console.error('❌ Route loading error:', routeError);
        throw routeError;
      }
      
      // Sync database
      await sequelize.sync({ force: false });
      console.log('✅ Database synchronized');
      
    } catch (dbError) {
      console.error('❌ CRITICAL: Database connection failed!');
      console.error('Database error:', dbError.message);
      console.error('\n⚠️  PRODUCTION MODE: Mock authentication is DISABLED');
      console.error('📋 Please check your database configuration:');
      console.error('   - Ensure PostgreSQL is running');
      console.error('   - Verify DB_HOST, DB_USER, DB_PASSWORD, DB_NAME in .env');
      console.error('   - Run: npm run db:create (if database doesn\'t exist)');
      console.error('   - Check connection string format\n');
      
      // Exit process - do NOT continue without database
      process.exit(1);
    }
    
    // Serve React app in production
    if (process.env.NODE_ENV === 'production') {
      app.use(express.static(path.join(__dirname, '../client/build')));
      
      app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/build/index.html'));
      });
    }

    // Error handling middleware
    app.use((err, req, res, next) => {
      console.error(err.stack);
      
      if (process.env.NODE_ENV === 'production') {
        res.status(500).json({ 
          message: 'Something went wrong!',
          error: 'Internal Server Error'
        });
      } else {
        res.status(500).json({ 
          message: err.message,
          error: err.stack
        });
      }
    });

    // 404 handler
    app.use('*', (req, res) => {
      res.status(404).json({ message: 'Route not found' });
    });
    
    const server = app.listen(PORT, () => {
      console.log(`✅ AmeriLend server running on port ${PORT}`);
      console.log(`📍 API Health Check: http://localhost:${PORT}/api/health`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      
      // Start cryptocurrency monitoring service if database is connected
      if (dbConnected) {
        try {
          const CryptocurrencyMonitoringService = require('./services/CryptocurrencyMonitoringService');
          const cryptoMonitor = new CryptocurrencyMonitoringService();
          cryptoMonitor.start();
          console.log('🔍 Cryptocurrency payment monitoring started');
        } catch (error) {
          console.warn('⚠️ Could not start crypto monitoring:', error.message);
        }
      }
    });
    
    // Keep process alive
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please stop other processes or use a different port.`);
        console.log('💡 Suggestion: Run "Get-Process node | Stop-Process -Force" to clear Node processes');
        // Don't throw error for port conflicts - let nodemon handle restart gracefully
        setTimeout(() => {
          console.log('🔄 Attempting restart in 5 seconds...');
        }, 5000);
        return;
      }
      console.error('❌ Server error:', error);
      throw error;
    });
    
    // Don't return - let the function stay alive to keep the server running
    // return server;
    
  } catch (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use`);
      console.log('💡 Stopping conflicting processes...');
      // Try to find and kill the process using this port
      try {
        require('child_process').execSync(`for /f "tokens=5" %a in ('netstat -aon ^| findstr :${PORT}') do taskkill /f /pid %a`, { stdio: 'ignore' });
        console.log('✅ Cleared port conflicts, retrying...');
        setTimeout(() => startServer(), 2000);
        return;
      } catch (killError) {
        console.log('⚠️ Could not automatically clear port. Please run: Get-Process node | Stop-Process -Force');
      }
    }
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
}

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit for unhandled rejections in development - log and continue
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  // Only exit for non-port related errors
  if (error.code !== 'EADDRINUSE') {
    process.exit(1);
  }
});

// Start the server (keep process alive)
startServer().catch(error => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

module.exports = app;
