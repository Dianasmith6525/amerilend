# 🚀 Deploy AmeriLend to amerilend.net

## Quick Deployment Guide for Your Custom Domain

Your domain: **amerilend.net** from Squarespace
Deployment stack: **Netlify (frontend)** + **Render (backend + database)**

---

## ✅ Pre-Deployment Complete

I've already configured:
- ✅ Production environment file (`.env.production`)
- ✅ Fixed all hardcoded localhost URLs
- ✅ API URL set to: `https://amerilend-api.onrender.com`
- ✅ Railway CLI installed
- ✅ Production build ready (201.1 KB)

---

## 🎯 Step 1: Deploy Backend to Render (5 minutes)

### 1.1 Push to GitHub First

```powershell
cd C:\Users\USER\Amerilend

# Initialize git (if not done)
git init
git add .
git commit -m "Production deployment for amerilend.net"

# Create new repo on GitHub:
# Go to: https://github.com/new
# Name it: amerilend
# DO NOT initialize with README

# Then push:
git remote add origin https://github.com/YOUR_USERNAME/amerilend.git
git branch -M main
git push -u origin main
```

### 1.2 Deploy Backend on Render

1. **Go to:** https://render.com
2. **Sign up** with GitHub
3. Click **"New +"** → **"Web Service"**
4. Select your `amerilend` repository
5. **Configure:**
   - Name: `amerilend-api`
   - Region: Oregon (US West) or closest
   - Branch: `main`
   - Runtime: **Node**
   - Build Command: `npm install`
   - Start Command: `node server/index.js`
   - Instance Type: **Free**

6. **Add Environment Variables** (click "Advanced"):

```env
NODE_ENV=production
PORT=10000

# JWT Secret - Generate secure random string
JWT_SECRET=CHANGE_THIS_TO_32_RANDOM_CHARACTERS_MIN

# Database - Will add after creating PostgreSQL
DATABASE_URL=will_be_added_next

# Email (get free key from SendGrid.com)
SENDGRID_API_KEY=your_sendgrid_key_here
SENDGRID_FROM_EMAIL=noreply@amerilend.net

# SMS (get from Twilio.com - $15.50 credit free)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Payment (get from Authorize.Net)
AUTHORIZE_NET_API_LOGIN=your_api_login_id
AUTHORIZE_NET_TRANSACTION_KEY=your_transaction_key
AUTHORIZE_NET_ENVIRONMENT=production

# CORS - Your domain
CORS_ORIGINS=https://amerilend.net,https://www.amerilend.net
```

7. Click **"Create Web Service"**

### 1.3 Add PostgreSQL Database

1. In Render dashboard, click **"New +"** → **"PostgreSQL"**
2. Configure:
   - Name: `amerilend-db`
   - Region: **Same as web service** (Oregon)
   - PostgreSQL Version: **15**
   - Plan: **Free**
3. Click **"Create Database"**
4. Wait 2-3 minutes for database to provision
5. Copy the **Internal Database URL**
6. Go back to your web service → **Environment**
7. Update `DATABASE_URL` with the copied URL
8. Click **"Save Changes"** (service will auto-redeploy)

### 1.4 Your Backend is Live! 🎉

Your API will be at: `https://amerilend-api.onrender.com`

Test it:
```powershell
curl https://amerilend-api.onrender.com/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "AmeriLend API is running"
}
```

---

## 🎯 Step 2: Deploy Frontend to Netlify (3 minutes)

### 2.1 Build Production Frontend

```powershell
cd C:\Users\USER\Amerilend\client
npm run build
```

You should see: `The build folder is ready to be deployed`

### 2.2 Deploy to Netlify

**Option A: Drag & Drop (Easiest)**

1. Go to: https://app.netlify.com
2. Sign up/login (use GitHub)
3. Drag the `C:\Users\USER\Amerilend\client\build` folder onto the Netlify dashboard
4. Wait 30 seconds - your site is live!

**Option B: Netlify CLI (More Control)**

```powershell
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd C:\Users\USER\Amerilend\client
netlify deploy --prod --dir=build
```

### 2.3 Get Your Netlify URL

You'll get something like: `https://wonderful-payne-123456.netlify.app`

Test it - your site is live!

---

## 🎯 Step 3: Connect amerilend.net to Netlify

### 3.1 In Netlify Dashboard

1. Go to **Site settings** → **Domain management**
2. Click **"Add custom domain"**
3. Enter: `amerilend.net`
4. Click **"Verify"**
5. Netlify will show DNS records

You'll see:

**A Record (for amerilend.net):**
```
Type: A
Name: @
Value: 75.2.60.5
TTL: 3600
```

**CNAME Record (for www.amerilend.net):**
```
Type: CNAME
Name: www
Value: wonderful-payne-123456.netlify.app
TTL: 3600
```

### 3.2 In Squarespace Dashboard

1. **Login to Squarespace:** https://account.squarespace.com
2. Go to **Settings** → **Domains**
3. Click on **amerilend.net**
4. Click **"DNS Settings"** or **"Advanced DNS"**

### 3.3 Add DNS Records in Squarespace

**Delete existing records first:**
- Remove any existing `A` records for `@`
- Remove any existing `CNAME` records for `www`

**Add new records:**

**Record 1 - Root Domain:**
```
Type: A
Host: @ (or leave blank)
Points to: 75.2.60.5
TTL: 1 Hour
```

**Record 2 - WWW Subdomain:**
```
Type: CNAME
Host: www
Points to: wonderful-payne-123456.netlify.app
TTL: 1 Hour
```

**Save changes!**

### 3.4 Wait for DNS Propagation

- DNS changes take 15 minutes to 48 hours
- Usually live within 30-60 minutes
- Check progress: https://www.whatsmydns.net/#A/amerilend.net

### 3.5 Enable HTTPS in Netlify

1. Back in Netlify → **Domain settings**
2. Wait for "Netlify DNS verification" (green checkmark)
3. Click **"Verify DNS configuration"**
4. Netlify will automatically provision SSL certificate (Let's Encrypt)
5. Enable **"Force HTTPS"** to redirect HTTP → HTTPS
6. Wait 1-2 minutes

Your site is now live with HTTPS! 🎉

---

## 🎯 Final URLs

After DNS propagation completes:

- **Website:** https://amerilend.net
- **Website (www):** https://www.amerilend.net
- **Backend API:** https://amerilend-api.onrender.com
- **Login Page:** https://amerilend.net/login
- **Register Page:** https://amerilend.net/register
- **AI Pre-Qualification:** https://amerilend.net (scroll down)

---

## 🧪 Testing Your Live Site

### Test Backend API
```powershell
# Health check
curl https://amerilend-api.onrender.com/api/health

# AI Pre-Qualification
curl -X POST https://amerilend-api.onrender.com/api/ai/pre-qualify-public `
  -H "Content-Type: application/json" `
  -d '{\"annualIncome\":60000,\"monthlyDebts\":1200,\"employmentStatus\":\"salaried\",\"employmentLengthMonths\":36,\"loanAmount\":15000,\"loanPurpose\":\"personal\"}'
```

### Test Frontend
1. Visit https://amerilend.net
2. Check AI pre-qualification form works
3. Visit https://amerilend.net/login
4. Test login with your account
5. Visit https://amerilend.net/register
6. Test registration flow

---

## 📊 What You Get (All Free!)

| Service | What it Does | Cost |
|---------|--------------|------|
| **Render Web Service** | Hosts your Node.js backend API | $0/month (Free tier) |
| **Render PostgreSQL** | Database for users, loans, etc. | $0/month (Free tier) |
| **Netlify Hosting** | Hosts your React frontend | $0/month (Free tier) |
| **Netlify CDN** | Global content delivery | Included |
| **SSL Certificate** | HTTPS encryption | Included (auto) |
| **Squarespace Domain** | amerilend.net | Already paid |
| **TOTAL** | | **$0/month** ✅ |

**Free Tier Limits:**
- Render: 750 hours/month (sleeps after 15 min inactivity)
- PostgreSQL: 1GB storage, 97 connection hours
- Netlify: 100GB bandwidth/month

---

## ⚠️ Important Notes

### Render Free Tier "Cold Starts"
- Your backend sleeps after 15 minutes of inactivity
- First request after sleep takes 30-60 seconds to wake up
- Subsequent requests are instant
- **Solution:** Upgrade to paid plan ($7/month) for always-on

### Get Your API Keys

**SendGrid (Email):**
1. Go to: https://signup.sendgrid.com
2. Free tier: 100 emails/day
3. Get API key from Settings → API Keys
4. Add to Render environment variables

**Twilio (SMS):**
1. Go to: https://www.twilio.com/try-twilio
2. Free $15.50 credit
3. Get Account SID, Auth Token, Phone Number
4. Add to Render environment variables

**Authorize.Net (Payments):**
1. Go to: https://www.authorize.net
2. Create sandbox account (testing)
3. Get API Login ID and Transaction Key
4. Add to Render environment variables
5. Use `AUTHORIZE_NET_ENVIRONMENT=sandbox` for testing

---

## 🔒 Security Checklist

Before going live, ensure:

- [ ] Strong JWT_SECRET (32+ random characters)
- [ ] Database credentials secure (auto-generated by Render)
- [ ] HTTPS enabled (automatic with Netlify)
- [ ] CORS set to your domains only
- [ ] Environment variables NOT in code
- [ ] API keys rotated from development keys
- [ ] Rate limiting enabled (already in code)
- [ ] SQL injection protection (already using Sequelize)
- [ ] XSS protection (already using Helmet.js)

---

## 🆘 Troubleshooting

### DNS not updating
```powershell
# Check DNS
nslookup amerilend.net
nslookup www.amerilend.net

# Or use online tool:
# https://www.whatsmydns.net/#A/amerilend.net
```

### Backend not responding
- Check Render logs: Dashboard → amerilend-api → Logs
- Verify DATABASE_URL is set
- Check all environment variables saved
- Look for startup errors

### CORS errors
- Ensure `CORS_ORIGINS` includes both:
  - `https://amerilend.net`
  - `https://www.amerilend.net`
- Redeploy backend after changing

### Frontend not updating
- Clear browser cache (Ctrl + Shift + R)
- Check Netlify deploy logs
- Verify build completed successfully

---

## 📞 Quick Deploy Commands Summary

```powershell
# 1. Push to GitHub
cd C:\Users\USER\Amerilend
git init
git add .
git commit -m "Deploy to amerilend.net"
git remote add origin https://github.com/YOUR_USERNAME/amerilend.git
git push -u origin main

# 2. Build frontend
cd client
npm run build

# 3. Deploy to Netlify (drag & drop build folder OR):
netlify login
netlify deploy --prod --dir=build

# 4. Deploy backend to Render (use web interface)
# Follow steps in section 1.2 above
```

---

## 🎉 You're Ready!

Your AmeriLend platform will be live at:
## **https://amerilend.net**

Features included:
✅ AI Pre-Qualification (no signup required)
✅ User Registration & Login
✅ Loan Applications
✅ Real Bitcoin/Ethereum/Solana payment logos
✅ Document Upload
✅ Admin Dashboard
✅ Email & SMS Verification
✅ Secure Authentication (JWT)
✅ Production Database
✅ HTTPS Encryption
✅ Custom Domain

---

## 🚀 Next Steps After Deployment

1. **Create Admin Account:**
```powershell
# SSH into Render or run locally connected to production DB
node create-admin.js
```

2. **Test Complete User Flow:**
   - Register new account
   - Verify email
   - Login
   - Fill out AI pre-qualification
   - Apply for loan
   - Upload documents
   - Test payment methods

3. **Monitor Performance:**
   - Render Dashboard: https://dashboard.render.com
   - Netlify Analytics: https://app.netlify.com
   - Check error logs regularly

4. **Consider Upgrading** (when you get users):
   - Render Web Service: $7/month (always-on, no cold starts)
   - Render PostgreSQL: $7/month (more storage, better performance)
   - Netlify Pro: $19/month (more bandwidth, analytics)

---

Need help with any step? I'm here to assist! 🎯
