# 🚀 AmeriLend Deployment Guide

## Production Build Ready ✅

Your application is production-ready with:
- ✅ AI Pre-Qualification System
- ✅ Real Authentication (JWT + bcrypt)
- ✅ PostgreSQL Database
- ✅ Custom Background Image
- ✅ Real Crypto Logos (Bitcoin, Ethereum, Solana)
- ✅ All Mock Code Removed
- ✅ Bundle Size: 201.1 KB (gzipped)

---

## 📦 What's Being Deployed

### Frontend (`client/build/`)
- Optimized React production build
- Static assets (JS, CSS, images)
- Size: ~201 KB gzipped

### Backend (`server/`)
- Node.js/Express API
- PostgreSQL database required
- Environment variables needed

---

## 🌐 Deployment Options

### Option 1: Netlify (Frontend Only - Easiest)

**Best for:** Quick deployment, JAMstack approach

1. **Install Netlify CLI:**
```powershell
npm install -g netlify-cli
```

2. **Deploy Frontend:**
```powershell
cd C:\Users\USER\Amerilend\client
netlify deploy --prod --dir=build
```

3. **Configure API:**
- Set up backend separately (see Option 3 for backend)
- Update frontend API URLs in `.env.production`

**Pros:** Free tier, automatic HTTPS, CDN, continuous deployment
**Cons:** Backend needs separate hosting

---

### Option 2: Vercel (Frontend + Serverless Functions)

**Best for:** Modern JAMstack with API routes

1. **Install Vercel CLI:**
```powershell
npm install -g vercel
```

2. **Deploy:**
```powershell
cd C:\Users\USER\Amerilend\client
vercel --prod
```

3. **Environment Variables:**
- Add in Vercel dashboard
- `REACT_APP_API_URL`, etc.

**Pros:** Free tier, great DX, automatic HTTPS
**Cons:** PostgreSQL needs external hosting

---

### Option 3: Heroku (Full Stack)

**Best for:** Complete application with database

1. **Install Heroku CLI:**
```powershell
# Download from: https://devcenter.heroku.com/articles/heroku-cli
```

2. **Create Heroku App:**
```powershell
cd C:\Users\USER\Amerilend
heroku login
heroku create amerilend-loan-platform
```

3. **Add PostgreSQL:**
```powershell
heroku addons:create heroku-postgresql:mini
```

4. **Set Environment Variables:**
```powershell
heroku config:set JWT_SECRET=your_super_secret_key_here
heroku config:set SENDGRID_API_KEY=your_sendgrid_key
heroku config:set TWILIO_ACCOUNT_SID=your_twilio_sid
heroku config:set TWILIO_AUTH_TOKEN=your_twilio_token
heroku config:set AUTHORIZE_NET_API_LOGIN=your_auth_net_login
heroku config:set AUTHORIZE_NET_TRANSACTION_KEY=your_auth_net_key
heroku config:set NODE_ENV=production
```

5. **Create Procfile:**
```powershell
# Already exists in your project
# Procfile contents: web: node server/index.js
```

6. **Deploy:**
```powershell
git add .
git commit -m "Production deployment"
git push heroku main
```

7. **Run Database Migrations:**
```powershell
heroku run node server/create-amerilend-db.js
```

8. **Open App:**
```powershell
heroku open
```

**Pros:** Full stack, managed PostgreSQL, easy scaling
**Cons:** Paid plans for production use

---

### Option 4: DigitalOcean App Platform

**Best for:** Managed hosting with full control

1. **Push to GitHub:**
```powershell
git add .
git commit -m "Production ready"
git push origin main
```

2. **Create App:**
- Go to https://cloud.digitalocean.com/apps
- Click "Create App"
- Connect GitHub repository
- Select `Amerilend` repo

3. **Configure:**
- **Web Service:**
  - Name: `amerilend-api`
  - Source: `server/`
  - Build Command: `npm install`
  - Run Command: `node index.js`
  - HTTP Port: `5000`

- **Static Site:**
  - Name: `amerilend-frontend`
  - Source: `client/`
  - Build Command: `npm run build`
  - Output Directory: `build/`

- **Database:**
  - Add PostgreSQL database
  - Version: 15

4. **Environment Variables:**
```
JWT_SECRET=your_jwt_secret
DATABASE_URL=${db.DATABASE_URL}
SENDGRID_API_KEY=your_key
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
NODE_ENV=production
```

5. **Deploy:**
- Click "Create Resources"
- Wait for deployment

**Pros:** Managed, auto-scaling, built-in database
**Cons:** $5-12/month minimum

---

### Option 5: AWS (EC2 + RDS)

**Best for:** Enterprise-grade deployment

**Frontend (S3 + CloudFront):**
```powershell
# Install AWS CLI
# Configure credentials

# Upload build to S3
aws s3 sync client/build/ s3://amerilend-frontend --delete

# Create CloudFront distribution
aws cloudfront create-distribution --origin-domain-name amerilend-frontend.s3.amazonaws.com
```

**Backend (EC2):**
1. Launch EC2 instance (Ubuntu 22.04)
2. SSH into instance
3. Install Node.js, PostgreSQL
4. Clone repository
5. Setup PM2 for process management
6. Configure NGINX reverse proxy

**Database (RDS):**
- Create PostgreSQL RDS instance
- Configure security groups
- Update connection string

**Pros:** Highly scalable, full control
**Cons:** Complex setup, higher cost

---

### Option 6: Railway (Fastest Full Stack)

**Best for:** Quick full-stack deployment

1. **Install Railway CLI:**
```powershell
npm install -g @railway/cli
```

2. **Login:**
```powershell
railway login
```

3. **Initialize:**
```powershell
cd C:\Users\USER\Amerilend
railway init
```

4. **Add PostgreSQL:**
```powershell
railway add --database postgresql
```

5. **Deploy:**
```powershell
railway up
```

6. **Set Variables:**
```powershell
railway variables set JWT_SECRET=your_secret
railway variables set NODE_ENV=production
```

**Pros:** Super easy, free tier, automatic HTTPS
**Cons:** Limited free tier hours

---

## 🔧 Pre-Deployment Checklist

### Environment Variables
```env
# .env.production
NODE_ENV=production
PORT=5000

# Database
DB_HOST=your_db_host
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=amerilend
DB_PORT=5432

# JWT
JWT_SECRET=your_ultra_secure_secret_key_min_32_chars

# Email
SENDGRID_API_KEY=your_sendgrid_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# SMS
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Payment
AUTHORIZE_NET_API_LOGIN=your_login
AUTHORIZE_NET_TRANSACTION_KEY=your_key
AUTHORIZE_NET_ENVIRONMENT=production

# CORS
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Database Setup
```powershell
# Run migrations on production database
node server/create-amerilend-db.js

# Verify connection
node -e "require('./server/config/database'); console.log('DB connected');"
```

### Security Checklist
- [ ] JWT_SECRET is strong (32+ characters)
- [ ] Database credentials secured
- [ ] HTTPS enabled
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Environment variables not in code
- [ ] API keys rotated from development
- [ ] Security headers configured (Helmet.js ✅)

---

## 🚀 Quick Deploy (Recommended: Railway)

**Fastest deployment path:**

```powershell
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Navigate to project
cd C:\Users\USER\Amerilend

# 3. Login and initialize
railway login
railway init

# 4. Add PostgreSQL
railway add

# Select PostgreSQL from the menu

# 5. Set environment variables
railway variables set JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
railway variables set NODE_ENV=production
railway variables set SENDGRID_API_KEY=your_key
railway variables set TWILIO_ACCOUNT_SID=your_sid
railway variables set TWILIO_AUTH_TOKEN=your_token

# 6. Deploy
railway up

# 7. Get your URL
railway domain
```

Your app will be live at: `https://your-app.railway.app`

---

## 📊 Post-Deployment Testing

### Health Check
```powershell
curl https://your-domain.com/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "AmeriLend API is running",
  "timestamp": "2025-11-02T..."
}
```

### Test AI Pre-Qualification
```powershell
curl -X POST https://your-domain.com/api/ai/pre-qualify-public `
  -H "Content-Type: application/json" `
  -d '{"annualIncome":60000,"monthlyDebts":1200,"employmentStatus":"salaried","employmentLengthMonths":36,"loanAmount":15000,"loanPurpose":"personal"}'
```

### Test Registration
- Navigate to: `https://your-domain.com/register`
- Create test account
- Verify email works
- Check database entry

### Test Login
- Navigate to: `https://your-domain.com/login`
- Login with test account
- Verify JWT token
- Check dashboard access

---

## 🔍 Monitoring & Maintenance

### Logging
- Backend logs: Check hosting platform dashboard
- Error tracking: Consider Sentry integration
- Performance: Use New Relic or Datadog

### Database Backups
- Automated daily backups
- Test restoration process
- Keep 30-day retention

### Updates
```powershell
# Update dependencies
npm update

# Rebuild
npm run build

# Redeploy
railway up  # or your chosen platform
```

---

## 💰 Cost Estimates

| Platform | Free Tier | Paid Plans |
|----------|-----------|------------|
| Netlify | 100GB/month | $19/month |
| Vercel | Unlimited hobby | $20/month |
| Heroku | Limited (512MB) | $7-25/month |
| Railway | 500 hours/month | $5/month |
| DigitalOcean | None | $12-48/month |
| AWS | 12 months free | Variable |

---

## 🆘 Troubleshooting

### Database Connection Fails
```bash
# Check connection string
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL

# Verify models
node -e "require('./server/models'); console.log('Models loaded');"
```

### Build Fails
```bash
# Clear cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Environment Variables Not Working
- Check platform-specific syntax
- Restart application after setting
- Verify variable names match code
- Check for typos in `.env` files

---

## 📞 Support Resources

- **Heroku Docs**: https://devcenter.heroku.com/
- **Railway Docs**: https://docs.railway.app/
- **Netlify Docs**: https://docs.netlify.com/
- **Vercel Docs**: https://vercel.com/docs
- **DigitalOcean Docs**: https://docs.digitalocean.com/

---

## ✅ Your Production Status

**Current State:**
- ✅ Production build created
- ✅ Backend running locally
- ✅ Frontend running locally
- ✅ Database configured
- ✅ All features tested
- ⏳ Ready to deploy

**Next Step:** Choose deployment platform and follow guide above!
