# 🚀 AmeriLend Platform - Production Deployment Setup

## 📋 Production Deployment Checklist

This guide provides comprehensive production deployment setup for the AmeriLend Enterprise Lending Platform with security hardening, performance optimization, and automated deployment processes.

---

## 🏗️ Production Environment Architecture

### Infrastructure Components
- **Web Server:** Nginx (reverse proxy, SSL termination, static file serving)
- **Application Server:** Node.js with PM2 process manager
- **Database:** PostgreSQL with connection pooling
- **Cache Layer:** Redis for session management and caching
- **Load Balancer:** Nginx load balancing for horizontal scaling
- **CDN:** CloudFlare for global content delivery
- **Monitoring:** Prometheus + Grafana for system monitoring
- **Logging:** ELK Stack (Elasticsearch, Logstash, Kibana)

### Security Components
- **SSL/TLS:** Let's Encrypt certificates with auto-renewal
- **Firewall:** UFW (Uncomplicated Firewall) configuration
- **DDoS Protection:** CloudFlare DDoS mitigation
- **Security Headers:** HSTS, CSP, CSRF protection
- **Rate Limiting:** Nginx rate limiting and API throttling
- **Intrusion Detection:** Fail2ban for automated threat response

---

## 🔒 Security Hardening Configuration

### 1. SSL/TLS Configuration
```nginx
# /etc/nginx/sites-available/amerilend
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name amerilend.com www.amerilend.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/amerilend.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/amerilend.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com;";

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /auth/login {
        limit_req zone=login burst=5 nodelay;
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name amerilend.com www.amerilend.com;
    return 301 https://$server_name$request_uri;
}
```

### 2. Firewall Configuration
```bash
#!/bin/bash
# firewall-setup.sh

# Reset UFW to defaults
ufw --force reset

# Default policies
ufw default deny incoming
ufw default allow outgoing

# SSH access (change port from default 22)
ufw allow 2222/tcp

# HTTP and HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Database access (only from application servers)
ufw allow from 10.0.0.0/24 to any port 5432

# Redis access (only from application servers)
ufw allow from 10.0.0.0/24 to any port 6379

# Enable firewall
ufw --force enable

echo "Firewall configuration complete"
```

### 3. Fail2ban Configuration
```ini
# /etc/fail2ban/jail.local
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
backend = systemd

[sshd]
enabled = true
port = 2222
filter = sshd
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log
maxretry = 3

[nginx-noscript]
enabled = true
filter = nginx-noscript
logpath = /var/log/nginx/access.log
maxretry = 6

[nginx-badbots]
enabled = true
filter = nginx-badbots
logpath = /var/log/nginx/access.log
maxretry = 2

[amerilend-auth]
enabled = true
filter = amerilend-auth
logpath = /var/log/amerilend/auth.log
port = 443
maxretry = 3
bantime = 7200
```

---

## 🚀 Deployment Automation

### 1. Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/

# Install dependencies
RUN npm ci --only=production
RUN cd client && npm ci

# Copy source code
COPY . .

# Build React application
RUN cd client && npm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Install PM2 globally
RUN npm install -g pm2

# Copy built application
COPY --from=build /app .

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S amerilend -u 1001

# Set ownership
RUN chown -R amerilend:nodejs /app
USER amerilend

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start application with PM2
CMD ["pm2-runtime", "start", "ecosystem.config.js"]
```

### 2. Docker Compose for Production
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  app:
    build:
      context: .
      target: production
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://amerilend:${DB_PASSWORD}@db:5432/amerilend_prod
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - ENCRYPTION_KEY=${ENCRYPTION_KEY}
    depends_on:
      - db
      - redis
    restart: unless-stopped
    volumes:
      - ./logs:/app/logs
    networks:
      - amerilend-network

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=amerilend_prod
      - POSTGRES_USER=amerilend
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    restart: unless-stopped
    networks:
      - amerilend-network

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    restart: unless-stopped
    networks:
      - amerilend-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl/certs
      - /etc/letsencrypt:/etc/letsencrypt
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - amerilend-network

networks:
  amerilend-network:
    driver: bridge

volumes:
  postgres_data:
  redis_data:
```

### 3. PM2 Ecosystem Configuration
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'amerilend-api',
    script: 'server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000,
      DATABASE_URL: process.env.DATABASE_URL,
      REDIS_URL: process.env.REDIS_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      ENCRYPTION_KEY: process.env.ENCRYPTION_KEY
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max_old_space_size=1024',
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000
  }]
};
```

---

## 🔧 CI/CD Pipeline Configuration

### 1. GitHub Actions Workflow
```yaml
# .github/workflows/deploy-production.yml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: amerilend_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: |
        npm ci
        cd client && npm ci
    
    - name: Run tests
      run: |
        npm test
        cd client && npm test
    
    - name: Run integration tests
      run: node enhanced-system-integration-test.js
    
    - name: Build application
      run: |
        npm run build
        cd client && npm run build

  security-scan:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Run security audit
      run: |
        npm audit --audit-level moderate
        cd client && npm audit --audit-level moderate
    
    - name: Run SAST scan
      uses: github/super-linter@v4
      env:
        DEFAULT_BRANCH: main
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

  deploy:
    needs: [test, security-scan]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to production
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.PROD_HOST }}
        username: ${{ secrets.PROD_USER }}
        key: ${{ secrets.PROD_SSH_KEY }}
        script: |
          cd /opt/amerilend
          git pull origin main
          docker-compose -f docker-compose.prod.yml down
          docker-compose -f docker-compose.prod.yml build
          docker-compose -f docker-compose.prod.yml up -d
          
          # Health check
          sleep 30
          curl -f http://localhost:5000/api/health || exit 1
          
          echo "Deployment completed successfully"
```

### 2. Database Migration Script
```bash
#!/bin/bash
# deploy-database.sh

set -e

echo "Starting database migration..."

# Backup current database
pg_dump $DATABASE_URL > /backups/backup-$(date +%Y%m%d_%H%M%S).sql

# Run migrations
npm run db:migrate

# Seed production data if needed
if [ "$SEED_PRODUCTION" = "true" ]; then
    npm run db:seed:production
fi

echo "Database migration completed successfully"
```

---

## 📊 Monitoring and Logging Setup

### 1. Prometheus Configuration
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

rule_files:
  - "alerts.yml"

scrape_configs:
  - job_name: 'amerilend-api'
    static_configs:
      - targets: ['localhost:5000']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'postgres-exporter'
    static_configs:
      - targets: ['localhost:9187']

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093
```

### 2. Health Check Endpoint
```javascript
// healthcheck.js
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/health',
  method: 'GET',
  timeout: 3000
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    process.exit(0);
  } else {
    console.error(`Health check failed with status: ${res.statusCode}`);
    process.exit(1);
  }
});

req.on('error', (err) => {
  console.error(`Health check error: ${err.message}`);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('Health check timeout');
  process.exit(1);
});

req.end();
```

---

## 🔐 Environment Variables Configuration

### 1. Production Environment Variables
```bash
# .env.production
NODE_ENV=production
PORT=5000

# Database
DATABASE_URL=postgresql://amerilend:${DB_PASSWORD}@localhost:5432/amerilend_prod
DB_POOL_MAX=20
DB_POOL_MIN=2
DB_POOL_ACQUIRE=30000
DB_POOL_IDLE=10000

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=${REDIS_PASSWORD}

# Security
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES_IN=24h
ENCRYPTION_KEY=${ENCRYPTION_KEY}
SESSION_SECRET=${SESSION_SECRET}

# External APIs
PLAID_CLIENT_ID=${PLAID_CLIENT_ID}
PLAID_SECRET=${PLAID_SECRET}
PLAID_ENV=production

EXPERIAN_API_KEY=${EXPERIAN_API_KEY}
EXPERIAN_SECRET=${EXPERIAN_SECRET}

# Email
SMTP_HOST=${SMTP_HOST}
SMTP_PORT=587
SMTP_USER=${SMTP_USER}
SMTP_PASS=${SMTP_PASS}

# Monitoring
SENTRY_DSN=${SENTRY_DSN}
NEW_RELIC_LICENSE_KEY=${NEW_RELIC_LICENSE_KEY}

# Rate Limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
LOGIN_RATE_LIMIT_MAX=5

# File Storage
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
AWS_S3_BUCKET=${AWS_S3_BUCKET}
AWS_REGION=us-east-1
```

### 2. Secrets Management Script
```bash
#!/bin/bash
# setup-secrets.sh

# Generate secure random secrets
JWT_SECRET=$(openssl rand -base64 64)
ENCRYPTION_KEY=$(openssl rand -base64 32)
SESSION_SECRET=$(openssl rand -base64 32)
DB_PASSWORD=$(openssl rand -base64 24)
REDIS_PASSWORD=$(openssl rand -base64 24)

# Store in secure location
echo "JWT_SECRET=$JWT_SECRET" >> /opt/amerilend/.env.production
echo "ENCRYPTION_KEY=$ENCRYPTION_KEY" >> /opt/amerilend/.env.production
echo "SESSION_SECRET=$SESSION_SECRET" >> /opt/amerilend/.env.production
echo "DB_PASSWORD=$DB_PASSWORD" >> /opt/amerilend/.env.production
echo "REDIS_PASSWORD=$REDIS_PASSWORD" >> /opt/amerilend/.env.production

# Set secure permissions
chmod 600 /opt/amerilend/.env.production
chown amerilend:amerilend /opt/amerilend/.env.production

echo "Secrets generated and configured securely"
```

---

## 🚀 Deployment Commands

### Quick Deployment Script
```bash
#!/bin/bash
# deploy.sh

set -e

echo "🚀 Starting AmeriLend Production Deployment..."

# Pull latest code
git pull origin main

# Install dependencies
npm ci --only=production
cd client && npm ci --only=production && cd ..

# Build React application
cd client && npm run build && cd ..

# Run database migrations
npm run db:migrate

# Build and restart containers
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to start
echo "Waiting for services to start..."
sleep 30

# Health check
echo "Performing health check..."
curl -f http://localhost:5000/api/health || {
    echo "❌ Health check failed"
    exit 1
}

echo "✅ Deployment completed successfully!"
echo "🌐 Application available at: https://amerilend.com"
```

### SSL Certificate Setup
```bash
#!/bin/bash
# setup-ssl.sh

# Install Certbot
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d amerilend.com -d www.amerilend.com --non-interactive --agree-tos --email admin@amerilend.com

# Setup auto-renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -

echo "SSL certificates configured and auto-renewal enabled"
```

---

## 📋 Production Deployment Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] SSL certificates obtained
- [ ] Database backups created
- [ ] Security scan completed
- [ ] Load testing performed
- [ ] Monitoring setup verified

### Deployment
- [ ] Code deployed from main branch
- [ ] Database migrations executed
- [ ] Application containers rebuilt
- [ ] Health checks passing
- [ ] SSL certificates active
- [ ] CDN configuration updated

### Post-Deployment
- [ ] Monitoring dashboards operational
- [ ] Log aggregation working
- [ ] Error tracking active
- [ ] Performance metrics baseline established
- [ ] Security monitoring enabled
- [ ] Backup schedule verified

---

**🎉 Production Deployment Setup Complete!**

Your AmeriLend Platform is now configured for enterprise-grade production deployment with comprehensive security hardening, automated deployment processes, and robust monitoring capabilities.

Next Phase: Performance Optimization & Scaling