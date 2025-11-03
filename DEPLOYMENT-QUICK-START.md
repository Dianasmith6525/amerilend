# 🚀 AMERILEND - QUICK DEPLOYMENT REFERENCE

## ✅ READY FOR PRODUCTION

Your AmeriLend platform is production-ready with:
- ✅ Backend API running on Port 5000
- ✅ Frontend running on Port 3000
- ✅ Stripe completely removed
- ✅ Authorize.Net payment processing
- ✅ Azure PostgreSQL database connected
- ✅ Security: JWT + bcrypt (12 rounds)
- ✅ Communication: Twilio + SendGrid

---

## 🌐 DEPLOYMENT: RENDER.COM (RECOMMENDED)

### Why Render?
- ✅ Free tier available
- ✅ Auto-deploy from GitHub
- ✅ PostgreSQL included (free tier)
- ✅ Easy environment variables
- ✅ No credit card needed for free tier

### Quick Steps:

**1. Push to GitHub:**
```bash
git init
git add .
git commit -m "AmeriLend production ready"
git remote add origin https://github.com/YOUR-USERNAME/amerilend.git
git branch -M main
git push -u origin main
```

**2. Sign up:** https://render.com (use GitHub login)

**3. Deploy Backend (Web Service):**
- Click "New +" → "Web Service"
- Connect GitHub repo
- **Name:** `amerilend-api`
- **Build Command:** `npm install`
- **Start Command:** `node server/index.js`
- **Plan:** Free

**4. Add Database (PostgreSQL):**
- Click "New +" → "PostgreSQL"
- **Name:** `amerilend-db`
- **Plan:** Free
- Copy the "Internal Database URL"

**5. Environment Variables (in Web Service):**
```
NODE_ENV=production
PORT=5000
DATABASE_URL=[paste Internal Database URL from step 4]
JWT_SECRET=[generate random 32+ character string]

# Payment Processing
AUTHORIZE_NET_API_LOGIN_ID=[your Authorize.Net login]
AUTHORIZE_NET_TRANSACTION_KEY=[your Authorize.Net key]
AUTHORIZE_NET_ENVIRONMENT=production

# Communication
SENDGRID_API_KEY=[your SendGrid API key]
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
TWILIO_ACCOUNT_SID=[your Twilio account SID]
TWILIO_AUTH_TOKEN=[your Twilio auth token]
TWILIO_PHONE_NUMBER=[your Twilio phone number]

# CORS (your frontend URL)
CORS_ORIGIN=https://amerilend-web.onrender.com
```

**6. Deploy Frontend (Static Site):**
- Click "New +" → "Static Site"
- Connect same GitHub repo
- **Name:** `amerilend-web`
- **Build Command:** `cd client && npm install && npm run build`
- **Publish Directory:** `client/build`
- **Plan:** Free
- **Environment Variable:**
  - `REACT_APP_API_URL=https://amerilend-api.onrender.com`

---

## 🎯 POST-DEPLOYMENT

Your live URLs will be:
- **Frontend:** https://amerilend-web.onrender.com
- **Backend:** https://amerilend-api.onrender.com
- **API Health:** https://amerilend-api.onrender.com/api/health

⏱️ **First deployment:** 5-10 minutes  
🔄 **Auto-deploys:** Every git push to main branch

---

## 🔧 ALTERNATIVE: RAILWAY.APP

If you prefer Railway ($5/month):

1. Sign up: https://railway.app
2. "New Project" → Import from GitHub
3. Add PostgreSQL database
4. Set environment variables (same as above)
5. Deploy automatically

Railway gives you:
- Better performance
- More generous free tier initially
- Easier database management
- $5/month after trial

---

## 📱 CUSTOM DOMAIN (OPTIONAL)

After deployment, you can add your own domain:

**Render:**
1. Go to your Static Site settings
2. Click "Custom Domain"
3. Add your domain (e.g., amerilend.com)
4. Update DNS with provided CNAME

**Cost:** $0 (domain registration costs ~$10-15/year)

---

## 🔐 ENVIRONMENT VARIABLES TO PREPARE

Before deploying, have these ready:

**Required:**
- [ ] Database URL (provided by Render)
- [ ] JWT_SECRET (generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

**Payment Processing:**
- [ ] Authorize.Net API Login ID
- [ ] Authorize.Net Transaction Key

**Communication:**
- [ ] SendGrid API Key
- [ ] SendGrid From Email
- [ ] Twilio Account SID
- [ ] Twilio Auth Token
- [ ] Twilio Phone Number

**APIs (optional):**
- [ ] Plaid Client ID (for income verification)
- [ ] Plaid Secret
- [ ] Experian API Key (for credit checks)

---

## 🚨 PRE-DEPLOYMENT CHECKLIST

- [ ] All environment variables documented
- [ ] Database schema ready (auto-syncs on first start)
- [ ] Payment gateway credentials in sandbox/production mode
- [ ] Email templates tested
- [ ] SMS templates tested
- [ ] CORS origins set correctly
- [ ] Git repository pushed to GitHub
- [ ] .env file NOT committed (in .gitignore)
- [ ] Production API keys (not test keys)

---

## 📊 MONITORING

After deployment, monitor:
- **Render Dashboard:** Check logs and metrics
- **Database:** Monitor connection pool
- **API Health:** https://your-api.onrender.com/api/health
- **Error Tracking:** Consider adding Sentry (optional)

---

## 💰 COSTS

**Free Tier (Render):**
- Web Service: Free (with sleep after 15min inactivity)
- PostgreSQL: Free (1GB storage)
- Static Site: Free (100GB bandwidth/month)

**Paid Tier (if needed):**
- Web Service: $7/month (no sleep)
- PostgreSQL: $7/month (more storage)
- Total: ~$14/month for always-on service

**Railway:**
- $5/month all included
- Better for production workloads

---

## 🆘 TROUBLESHOOTING

**Build fails:**
- Check build logs in Render dashboard
- Verify all dependencies in package.json
- Check Node.js version (should be 18+)

**Database connection fails:**
- Verify DATABASE_URL is set correctly
- Check database is in same region as web service
- Ensure database is active

**CORS errors:**
- Update CORS_ORIGIN environment variable
- Match your frontend URL exactly

**API not responding:**
- Check web service logs
- Verify START command is correct
- Check all required env vars are set

---

## 📞 SUPPORT

- Render Docs: https://render.com/docs
- Railway Docs: https://docs.railway.app
- AmeriLend Issues: Create issue in GitHub repo

---

**Ready to deploy? Run:** `./DEPLOY.ps1`

**Need help?** All deployment files are ready in this folder.
