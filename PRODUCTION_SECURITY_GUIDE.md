# 🔐 AmeriLend Production Security Setup Guide

## ⚠️ CRITICAL SECURITY NOTICE
This guide covers essential security measures for handling real cryptocurrency payments. **NEVER** deploy to production without implementing these security measures.

## 🏆 Security Checklist

### ✅ 1. Secure Private Key Management

#### Current Development Setup (INSECURE for production):
```env
# ❌ DEVELOPMENT ONLY - Change for production
HD_WALLET_SEED=abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon art
WALLET_ENCRYPTION_KEY=your-strong-encryption-key-change-in-production
```

#### ✅ Production Security Requirements:

**A. Generate Secure HD Wallet Seed:**
```bash
# Use a hardware wallet or secure offline environment
# Generate with high entropy (256 bits minimum)
# NEVER use default test seeds in production
```

**B. Strong Encryption Keys:**
```bash
# Generate cryptographically secure encryption key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**C. Environment Variable Security:**
- Use proper secrets management (AWS Secrets Manager, Azure Key Vault, etc.)
- Never commit `.env` files to version control
- Use different keys for development/staging/production

### ✅ 2. Treasury Wallet Security

#### Current Treasury Addresses:
```
Bitcoin:  bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
Ethereum: 0x742d35Cc6634C0532925a3b8D5C9E3c30F5c6DD3
USDT:     0x742d35Cc6634C0532925a3b8D5C9E3c30F5c6DD3
Solana:   9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM
```

#### ✅ Production Treasury Security:

**A. Hardware Wallet Integration:**
- Use Ledger/Trezor for treasury wallet generation
- Never store treasury private keys on servers
- Use multi-signature wallets for large amounts

**B. Hot/Cold Wallet Strategy:**
- **Hot Wallet:** Small amounts for daily operations (auto-sweep target)
- **Cold Wallet:** Main treasury storage (hardware wallet)
- **Warm Wallet:** Intermediate storage for batch transfers

**C. Treasury Address Verification:**
- Verify you control all treasury addresses before going live
- Test small amounts first
- Document recovery procedures

### ✅ 3. Database Security

#### Current Configuration:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=amerilend_db
DB_USER=postgres
DB_PASSWORD=password123  # ❌ CHANGE FOR PRODUCTION
```

#### ✅ Production Database Security:
- Strong database passwords (20+ characters, mixed case, symbols)
- Enable SSL/TLS connections
- Restrict database access by IP
- Regular automated backups
- Encrypt database at rest
- Use connection pooling with authentication

### ✅ 4. API Security

#### ✅ Production API Security Measures:
- Enable HTTPS only (SSL certificates)
- Implement rate limiting
- Use API authentication tokens
- Enable CORS restrictions
- Input validation and sanitization
- Regular security audits

### ✅ 5. Server Security

#### ✅ Production Server Requirements:
- Firewall configuration (only necessary ports open)
- SSH key authentication (disable password login)
- Regular security updates
- Monitoring and logging
- Fail2ban for intrusion prevention
- Regular backups

### ✅ 6. Payment Processing Security

#### Current Features (Already Implemented):
- ✅ HD Wallet system with unique addresses per user
- ✅ Encrypted private key storage
- ✅ Automatic fund sweeping
- ✅ Database audit trails
- ✅ Real-time monitoring

#### ✅ Additional Production Security:
- Transaction confirmation thresholds
- Maximum payment limits
- Suspicious activity detection
- Customer KYC/AML compliance
- Payment reversal procedures

### ✅ 7. Backup and Recovery

#### ✅ Critical Backup Requirements:
- **HD Wallet Seed:** Secure offline backup (multiple locations)
- **Database:** Daily automated backups with encryption
- **Private Keys:** Encrypted backup storage
- **Configuration:** Version-controlled environment configs
- **Recovery Testing:** Regular disaster recovery drills

## 🚀 Production Deployment Steps

### 1. Secure Environment Setup
```bash
# Generate production encryption key
PRODUCTION_ENCRYPTION_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

# Generate secure database password
DB_PRODUCTION_PASSWORD=$(node -e "console.log(require('crypto').randomBytes(16).toString('base64'))")
```

### 2. Hardware Wallet Treasury Setup
1. Purchase hardware wallet (Ledger Nano S/X or Trezor)
2. Generate new seed phrase in offline environment
3. Create treasury addresses for each cryptocurrency
4. Test with small amounts first
5. Update environment variables with new addresses

### 3. Secure Server Configuration
```bash
# Install security updates
sudo apt update && sudo apt upgrade -y

# Configure firewall
sudo ufw enable
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS

# Disable password authentication
sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart sshd
```

### 4. SSL Certificate Setup
```bash
# Install Let's Encrypt certificate
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 5. Database Security
```sql
-- Create production database user with limited permissions
CREATE USER amerilend_prod WITH PASSWORD 'your_secure_password_here';
GRANT CONNECT ON DATABASE amerilend_db TO amerilend_prod;
GRANT USAGE ON SCHEMA public TO amerilend_prod;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO amerilend_prod;
```

### 6. Production Environment Variables
Create secure `.env.production`:
```env
NODE_ENV=production
PORT=443

# Secure Database
DB_HOST=your-secure-db-host
DB_PORT=5432
DB_NAME=amerilend_prod
DB_USER=amerilend_prod
DB_PASSWORD=your_ultra_secure_password_here
DB_SSL=true

# Strong JWT Secret (256+ bits)
JWT_SECRET=your_cryptographically_secure_jwt_secret_here

# Production Treasury Addresses (Hardware Wallet Generated)
BITCOIN_TREASURY_ADDRESS=your_hardware_wallet_bitcoin_address
ETHEREUM_TREASURY_ADDRESS=your_hardware_wallet_ethereum_address
USDT_TREASURY_ADDRESS=your_hardware_wallet_ethereum_address
SOLANA_TREASURY_ADDRESS=your_hardware_wallet_solana_address

# Secure HD Wallet Seed (Hardware Generated)
HD_WALLET_SEED=your_secure_hardware_generated_seed_phrase
WALLET_ENCRYPTION_KEY=your_256_bit_encryption_key

# API Security
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=50
ENABLE_CORS=false
ALLOWED_ORIGINS=https://yourdomain.com

# Monitoring and Alerts
TREASURY_ALERT_THRESHOLD=10000  # USD threshold for alerts
ADMIN_EMAIL=your-admin@email.com
SLACK_WEBHOOK_URL=your_slack_monitoring_webhook
```

## 🚨 Security Monitoring

### Real-Time Alerts Setup:
- Large transaction alerts (>$10,000)
- Failed authentication attempts
- Unusual payment patterns
- Treasury balance changes
- System error notifications

### Regular Security Audits:
- Monthly security reviews
- Quarterly penetration testing
- Annual compliance audits
- Continuous vulnerability scanning

## 📞 Emergency Procedures

### In Case of Security Incident:
1. **Immediately disable payment processing**
2. **Transfer funds to cold storage**
3. **Notify customers and authorities**
4. **Conduct forensic analysis**
5. **Implement additional security measures**

### Emergency Contacts:
- Technical Lead: [Your Contact]
- Security Team: [Security Contact]
- Legal Counsel: [Legal Contact]
- Law Enforcement: Local cyber crime unit

## ✅ Pre-Launch Security Verification

Before going live, verify:
- [ ] All treasury addresses controlled by hardware wallet
- [ ] Database passwords changed from defaults
- [ ] SSL certificates installed and working
- [ ] Firewall configured and tested
- [ ] Backup procedures tested
- [ ] Recovery procedures documented
- [ ] Team trained on security procedures
- [ ] Incident response plan documented
- [ ] Insurance coverage reviewed
- [ ] Legal compliance verified

## 🎯 Next Steps

1. **Generate production treasury wallets with hardware wallet**
2. **Set up secure hosting environment (AWS/Azure/GCP)**
3. **Implement SSL certificates and domain setup**
4. **Configure production database with security**
5. **Test all security measures thoroughly**
6. **Train team on security procedures**
7. **Launch with gradual rollout**

---

**⚠️ REMEMBER: Security is not optional when handling real money. Take time to implement these measures properly before accepting real payments.**