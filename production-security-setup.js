#!/usr/bin/env node
/**
 * AmeriLend Production Security Setup Tool
 * Interactive tool to help configure production security
 */

require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

console.log('\n🔐 AmeriLend Production Security Setup');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

class ProductionSecuritySetup {
    constructor() {
        this.securityChecks = [];
    }

    /**
     * Generate cryptographically secure keys
     */
    generateSecureKeys() {
        console.log('\n🔑 Generating Secure Production Keys...');
        
        const encryptionKey = crypto.randomBytes(32).toString('hex');
        const jwtSecret = crypto.randomBytes(64).toString('hex');
        const dbPassword = crypto.randomBytes(24).toString('base64').replace(/[/+=]/g, '');
        
        console.log('✅ Generated secure keys:');
        console.log(`   Encryption Key: ${encryptionKey.substring(0, 20)}...`);
        console.log(`   JWT Secret: ${jwtSecret.substring(0, 20)}...`);
        console.log(`   DB Password: ${dbPassword.substring(0, 10)}...`);
        
        return {
            encryptionKey,
            jwtSecret,
            dbPassword
        };
    }

    /**
     * Check current security configuration
     */
    checkCurrentSecurity() {
        console.log('\n🔍 Security Assessment of Current Configuration:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        const checks = [
            {
                name: 'HD Wallet Seed Security',
                current: process.env.HD_WALLET_SEED,
                secure: !process.env.HD_WALLET_SEED?.includes('abandon'),
                recommendation: 'Generate hardware wallet seed phrase'
            },
            {
                name: 'Encryption Key Strength',
                current: process.env.WALLET_ENCRYPTION_KEY,
                secure: process.env.WALLET_ENCRYPTION_KEY?.length >= 64,
                recommendation: 'Use 256-bit (64 character) encryption key'
            },
            {
                name: 'Database Password',
                current: process.env.DB_PASSWORD,
                secure: process.env.DB_PASSWORD !== 'password123' && process.env.DB_PASSWORD?.length >= 16,
                recommendation: 'Change from default password to strong 20+ character password'
            },
            {
                name: 'JWT Secret',
                current: process.env.JWT_SECRET,
                secure: process.env.JWT_SECRET?.length >= 64,
                recommendation: 'Use cryptographically secure 512-bit JWT secret'
            },
            {
                name: 'Environment Mode',
                current: process.env.NODE_ENV,
                secure: process.env.NODE_ENV === 'production',
                recommendation: 'Set NODE_ENV=production for live deployment'
            },
            {
                name: 'Mock Payments Disabled',
                current: process.env.MOCK_PAYMENTS,
                secure: process.env.MOCK_PAYMENTS === 'false',
                recommendation: 'Disable mock payments for real transactions'
            }
        ];
        
        let secureCount = 0;
        
        checks.forEach(check => {
            const status = check.secure ? '✅' : '❌';
            const currentValue = check.current ? 
                (check.current.length > 20 ? `${check.current.substring(0, 20)}...` : check.current) : 
                'Not Set';
            
            console.log(`${status} ${check.name}`);
            console.log(`   Current: ${currentValue}`);
            if (!check.secure) {
                console.log(`   🔧 Action: ${check.recommendation}`);
            }
            console.log('');
            
            if (check.secure) secureCount++;
        });
        
        console.log(`📊 Security Score: ${secureCount}/${checks.length} (${Math.round(secureCount/checks.length*100)}%)`);
        
        if (secureCount < checks.length) {
            console.log('⚠️  CRITICAL: System not ready for production deployment');
        } else {
            console.log('✅ Security configuration meets production standards');
        }
        
        return { checks, secureCount, total: checks.length };
    }

    /**
     * Generate production environment file
     */
    generateProductionEnv() {
        console.log('\n📝 Generating Production Environment Template...');
        
        const keys = this.generateSecureKeys();
        
        const productionEnv = `# AmeriLend Production Environment Configuration
# ⚠️ CRITICAL: Never commit this file to version control
# Generated: ${new Date().toISOString()}

# Environment
NODE_ENV=production
PORT=443

# Database Configuration (CHANGE THESE)
DB_HOST=your-production-db-host.com
DB_PORT=5432
DB_NAME=amerilend_prod
DB_USER=amerilend_prod
DB_PASSWORD=${keys.dbPassword}
DB_SSL=true

# JWT Secret (Cryptographically Secure)
JWT_SECRET=${keys.jwtSecret}

# Plaid API Configuration (Production)
PLAID_CLIENT_ID=your_production_plaid_client_id
PLAID_SECRET=your_production_plaid_secret
PLAID_PUBLIC_KEY=your_production_plaid_public_key
PLAID_ENV=production

# Experian API Configuration (Production)
EXPERIAN_API_KEY=your_production_experian_key
EXPERIAN_API_SECRET=your_production_experian_secret
EXPERIAN_BASE_URL=https://api.experian.com

# Email Configuration (Production)
EMAIL_SERVICE=sendgrid
EMAIL_USER=your-production-email@yourdomain.com
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=AmeriLend
SENDGRID_API_KEY=your_production_sendgrid_key

# Twilio SMS Configuration (Production)
TWILIO_ACCOUNT_SID=your_production_twilio_sid
TWILIO_AUTH_TOKEN=your_production_twilio_token
TWILIO_PHONE_NUMBER=your_production_phone_number

# Application Configuration
BASE_URL=https://yourdomain.com

# Authorize.Net API Configuration (Production)
AUTHORIZENET_API_LOGIN_ID=your_production_authorize_login
AUTHORIZENET_TRANSACTION_KEY=your_production_authorize_key
AUTHORIZENET_ENVIRONMENT=production

# Production Flags (Disable ALL mock services)
MOCK_PAYMENTS=false
MOCK_CREDIT_CHECKS=false
MOCK_EMAIL=false
MOCK_DATABASE=false

# HD Wallet Configuration (CRITICAL: Generate with Hardware Wallet)
# ⚠️ REPLACE WITH HARDWARE WALLET GENERATED SEED
HD_WALLET_SEED=REPLACE_WITH_HARDWARE_WALLET_SEED_PHRASE
WALLET_ENCRYPTION_KEY=${keys.encryptionKey}

# Treasury Addresses (CRITICAL: Use Hardware Wallet Addresses)
# ⚠️ REPLACE WITH YOUR ACTUAL TREASURY ADDRESSES
BITCOIN_TREASURY_ADDRESS=REPLACE_WITH_HARDWARE_WALLET_BITCOIN_ADDRESS
ETHEREUM_TREASURY_ADDRESS=REPLACE_WITH_HARDWARE_WALLET_ETHEREUM_ADDRESS
USDT_TREASURY_ADDRESS=REPLACE_WITH_HARDWARE_WALLET_ETHEREUM_ADDRESS
SOLANA_TREASURY_ADDRESS=REPLACE_WITH_HARDWARE_WALLET_SOLANA_ADDRESS

# Blockchain RPC URLs (Production)
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your-production-project-id
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Security Configuration
BCRYPT_ROUNDS=14
JWT_EXPIRE=24h
REFRESH_TOKEN_EXPIRE=7d

# Rate Limiting (Production)
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=50

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_DIR=/secure/uploads

# Monitoring and Alerts
TREASURY_ALERT_THRESHOLD=10000
ADMIN_EMAIL=admin@yourdomain.com
SLACK_WEBHOOK_URL=your_slack_monitoring_webhook

# SSL Configuration
SSL_CERT_PATH=/etc/ssl/certs/yourdomain.crt
SSL_KEY_PATH=/etc/ssl/private/yourdomain.key

# CORS Configuration (Restrict to your domain)
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
`;

        fs.writeFileSync('.env.production.template', productionEnv);
        console.log('✅ Created: .env.production.template');
        console.log('');
        console.log('🔧 Next Steps:');
        console.log('1. Copy template: cp .env.production.template .env.production');
        console.log('2. Replace all placeholder values with real production values');
        console.log('3. Generate treasury addresses with hardware wallet');
        console.log('4. Test configuration in staging environment');
        console.log('5. Deploy to production server with secure hosting');
    }

    /**
     * Display treasury security recommendations
     */
    displayTreasurySecurityGuide() {
        console.log('\n🏦 Treasury Security Implementation Guide:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        console.log('\n📱 1. Hardware Wallet Setup:');
        console.log('   • Purchase Ledger Nano S/X or Trezor Model T');
        console.log('   • Generate seed phrase in OFFLINE environment');
        console.log('   • Create addresses for: Bitcoin, Ethereum, Solana');
        console.log('   • Test with small amounts first ($10-100)');
        console.log('   • Backup seed phrase in multiple secure locations');
        
        console.log('\n🔄 2. Hot/Cold Wallet Strategy:');
        console.log('   • Hot Wallet: Daily operations (<$10,000)');
        console.log('   • Cold Wallet: Main treasury (hardware wallet)');
        console.log('   • Auto-sweep from hot to cold daily');
        
        console.log('\n🔐 3. Current Treasury Addresses:');
        console.log(`   Bitcoin:  ${process.env.BITCOIN_TREASURY_ADDRESS || 'Not Set'}`);
        console.log(`   Ethereum: ${process.env.ETHEREUM_TREASURY_ADDRESS || 'Not Set'}`);
        console.log(`   USDT:     ${process.env.USDT_TREASURY_ADDRESS || 'Not Set'}`);
        console.log(`   Solana:   ${process.env.SOLANA_TREASURY_ADDRESS || 'Not Set'}`);
        
        console.log('\n⚠️  CRITICAL: Verify you control these addresses before going live!');
    }

    /**
     * Run complete security setup
     */
    run() {
        const assessment = this.checkCurrentSecurity();
        this.displayTreasurySecurityGuide();
        this.generateProductionEnv();
        
        console.log('\n🎯 Production Readiness Summary:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        if (assessment.secureCount === assessment.total) {
            console.log('✅ READY: Security configuration meets production standards');
            console.log('📋 Complete final checklist in PRODUCTION_SECURITY_GUIDE.md');
        } else {
            console.log('❌ NOT READY: Security issues must be resolved first');
            console.log(`📊 Fix ${assessment.total - assessment.secureCount} remaining security issues`);
        }
        
        console.log('\n📚 Additional Resources:');
        console.log('   • Read: PRODUCTION_SECURITY_GUIDE.md');
        console.log('   • Configure: .env.production.template');
        console.log('   • Test: Start with small amounts');
        console.log('   • Monitor: Use treasury-dashboard.html');
    }
}

// Command line interface
if (process.argv[2] === 'check') {
    const setup = new ProductionSecuritySetup();
    setup.checkCurrentSecurity();
} else if (process.argv[2] === 'generate') {
    const setup = new ProductionSecuritySetup();
    setup.generateProductionEnv();
} else if (process.argv[2] === 'treasury') {
    const setup = new ProductionSecuritySetup();
    setup.displayTreasurySecurityGuide();
} else {
    const setup = new ProductionSecuritySetup();
    setup.run();
}

module.exports = ProductionSecuritySetup;