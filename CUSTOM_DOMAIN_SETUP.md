# 🌐 Custom Domain Setup - Squarespace Domain

## Your Situation
- ✅ Domain purchased from Squarespace
- ✅ Application ready to deploy
- 🎯 Goal: Connect your domain to AmeriLend platform

---

## 🚀 Recommended Deployment: Netlify + Render

This is the **best approach** for Squarespace domains:
- **Netlify**: Hosts your frontend (free tier)
- **Render**: Hosts your backend API (free tier)
- **PostgreSQL**: Database on Render (free tier)

---

## Step 1: Deploy Backend to Render

### 1.1 Push to GitHub (if not already done)
```powershell
cd C:\Users\USER\Amerilend

# Initialize git if needed
git init
git add .
git commit -m "Production ready deployment"

# Create GitHub repo and push
# Go to https://github.com/new
# Then:
git remote add origin https://github.com/YOUR_USERNAME/amerilend.git
git branch -M main
git push -u origin main
```

### 1.2 Deploy to Render
1. Go to https://render.com
2. Sign up/Login with GitHub
3. Click **"New +"** → **"Web Service"**
4. Connect your `amerilend` repository
5. Configure:
   - **Name**: `amerilend-api`
   - **Region**: US West (or closest to you)
   - **Branch**: `main`
   - **Root Directory**: (leave blank)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server/index.js`
   - **Instance Type**: `Free`

### 1.3 Add PostgreSQL Database
1. In Render dashboard, click **"New +"** → **"PostgreSQL"**
2. Configure:
   - **Name**: `amerilend-db`
   - **Region**: Same as web service
   - **PostgreSQL Version**: 15
   - **Plan**: `Free`
3. Click **"Create Database"**
4. Copy the **Internal Database URL**

### 1.4 Set Environment Variables
In your web service settings, add these environment variables:

```env
NODE_ENV=production
PORT=10000

# Database (paste the Internal Database URL from step 1.3)
DATABASE_URL=postgresql://username:password@hostname:5432/database

# JWT Secret (generate a secure one)
JWT_SECRET=your_32_character_secure_random_string_here

# Email (get from SendGrid.com)
SENDGRID_API_KEY=SG.your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# SMS (get from Twilio.com)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Payment (get from Authorize.Net)
AUTHORIZE_NET_API_LOGIN=your_api_login_id
AUTHORIZE_NET_TRANSACTION_KEY=your_transaction_key
AUTHORIZE_NET_ENVIRONMENT=production

# CORS - Update with your domain
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 1.5 Deploy Backend
- Click **"Create Web Service"**
- Wait for deployment (3-5 minutes)
- Your API will be at: `https://amerilend-api.onrender.com`
- Test: `https://amerilend-api.onrender.com/api/health`

---

## Step 2: Deploy Frontend to Netlify

### 2.1 Build Frontend
```powershell
cd C:\Users\USER\Amerilend\client

# Update API URL for production
# Edit: src/config/api.ts or .env.production
# Set: REACT_APP_API_URL=https://amerilend-api.onrender.com
```

### 2.2 Create .env.production
```powershell
# Create file: client/.env.production
echo "REACT_APP_API_URL=https://amerilend-api.onrender.com" | Out-File -FilePath .env.production -Encoding utf8
```

### 2.3 Rebuild Production
```powershell
npm run build
```

### 2.4 Deploy to Netlify
1. Go to https://app.netlify.com
2. Sign up/Login with GitHub
3. Click **"Add new site"** → **"Import an existing project"**
4. Choose **GitHub** and select `amerilend` repo
5. Configure:
   - **Branch**: `main`
   - **Base directory**: `client`
   - **Build command**: `npm run build`
   - **Publish directory**: `client/build`
6. Click **"Deploy site"**

### 2.5 Get Netlify URL
- You'll get a URL like: `https://random-name-123456.netlify.app`
- Your site is now live!

---

## Step 3: Connect Squarespace Domain to Netlify

### 3.1 In Netlify Dashboard
1. Go to **Site settings** → **Domain management**
2. Click **"Add custom domain"**
3. Enter your domain: `yourdomain.com`
4. Click **"Verify"**
5. Netlify will show DNS records you need to add

### 3.2 Get DNS Records from Netlify
You'll see something like:

**For root domain (yourdomain.com):**
- Type: `A`
- Name: `@`
- Value: `75.2.60.5` (Netlify's IP)

**For www subdomain:**
- Type: `CNAME`
- Name: `www`
- Value: `random-name-123456.netlify.app`

### 3.3 In Squarespace Dashboard
1. Log into Squarespace
2. Go to **Settings** → **Domains** → **DNS Settings**
3. Click your domain
4. Click **"Advanced Settings"** or **"DNS Settings"**

### 3.4 Add DNS Records in Squarespace

**Option A: External Site (Recommended)**
1. In Squarespace domain settings, find **"Use a Domain I Own"** or **"Point Domain"**
2. Choose **"Connect a domain to a third-party site"**
3. Add these records:

   **A Record** (for yourdomain.com):
   ```
   Host: @
   Points to: 75.2.60.5
   TTL: 3600
   ```

   **CNAME Record** (for www.yourdomain.com):
   ```
   Host: www
   Points to: random-name-123456.netlify.app
   TTL: 3600
   ```

**Option B: Manual DNS Records**
1. Click **"Manage"** next to your domain
2. Go to **"Advanced DNS"** or **"DNS Settings"**
3. Delete any existing A or CNAME records for @ and www
4. Add the Netlify records above

### 3.5 Wait for DNS Propagation
- DNS changes take 15 minutes to 48 hours
- Usually works within 1-2 hours
- Check status: https://www.whatsmydns.net/

### 3.6 Enable HTTPS in Netlify
1. Back in Netlify → **Domain settings**
2. Wait for "Netlify DNS verification" to complete
3. Click **"Verify DNS configuration"**
4. Enable **"HTTPS"** (automatic with Let's Encrypt)
5. Check **"Force HTTPS"** to redirect HTTP to HTTPS

---

## Step 4: Update CORS in Backend

Update your backend CORS settings with your domain:

1. Go to Render dashboard → `amerilend-api` → **Environment**
2. Update `CORS_ORIGINS`:
   ```
   CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
   ```
3. Click **"Save Changes"**
4. Service will auto-redeploy

---

## 🎯 Final Checklist

- [ ] Backend deployed to Render
- [ ] PostgreSQL database created and connected
- [ ] Environment variables set in Render
- [ ] Frontend built with production API URL
- [ ] Frontend deployed to Netlify
- [ ] Custom domain added in Netlify
- [ ] DNS records added in Squarespace
- [ ] DNS propagation complete (check whatsmydns.net)
- [ ] HTTPS enabled in Netlify
- [ ] CORS updated with custom domain
- [ ] Test login at https://yourdomain.com/login
- [ ] Test AI pre-qualification at https://yourdomain.com

---

## 🔧 Alternative: Squarespace DNS + Any Host

If you want to use different hosting:

### Point to Vercel
```
A Record: @ → 76.76.21.21
CNAME: www → cname.vercel-dns.com
```

### Point to Railway
```
A Record: @ → (get from Railway dashboard)
CNAME: www → (get from Railway dashboard)
```

### Point to Heroku
```
CNAME: @ → your-app.herokuapp.com
CNAME: www → your-app.herokuapp.com
```

---

## 📊 Testing Your Deployment

### Test Backend
```powershell
# Health check
curl https://amerilend-api.onrender.com/api/health

# AI endpoint
curl -X POST https://amerilend-api.onrender.com/api/ai/pre-qualify-public `
  -H "Content-Type: application/json" `
  -d '{"annualIncome":60000,"monthlyDebts":1200,"employmentStatus":"salaried","employmentLengthMonths":36,"loanAmount":15000,"loanPurpose":"personal"}'
```

### Test Frontend
1. Visit: `https://yourdomain.com`
2. Check AI pre-qualification form
3. Visit: `https://yourdomain.com/login`
4. Test login functionality
5. Visit: `https://yourdomain.com/register`
6. Test registration

---

## 💰 Cost Summary

| Service | Plan | Cost |
|---------|------|------|
| Render Web Service | Free | $0/month |
| Render PostgreSQL | Free | $0/month |
| Netlify Hosting | Free | $0/month |
| Squarespace Domain | Existing | ~$20/year |
| **Total Monthly** | | **$0** |

**Free tier limits:**
- Render: 750 hours/month (sleeps after 15 min inactivity)
- Netlify: 100GB bandwidth/month
- PostgreSQL: 1GB storage

**Upgrade when needed:**
- Render Web Service: $7/month (always on)
- PostgreSQL: $7/month (more storage)
- Netlify Pro: $19/month (more bandwidth)

---

## 🆘 Troubleshooting

### DNS Not Working
```powershell
# Check DNS propagation
nslookup yourdomain.com
nslookup www.yourdomain.com

# Or visit: https://www.whatsmydns.net/#A/yourdomain.com
```

### Backend Not Responding
- Check Render logs: Dashboard → Service → Logs
- Verify DATABASE_URL is set correctly
- Check environment variables are saved

### CORS Errors
- Ensure CORS_ORIGINS includes your domain
- Must include both `https://yourdomain.com` and `https://www.yourdomain.com`
- Redeploy backend after changing

### Squarespace DNS Issues
- Some Squarespace plans restrict external DNS
- May need to transfer domain to Netlify DNS
- Contact Squarespace support if records won't save

---

## 🚀 Quick Start Commands

```powershell
# 1. Update API URL in frontend
cd C:\Users\USER\Amerilend\client
echo "REACT_APP_API_URL=https://amerilend-api.onrender.com" | Out-File -FilePath .env.production -Encoding utf8

# 2. Build production frontend
npm run build

# 3. Install Netlify CLI
npm install -g netlify-cli

# 4. Deploy to Netlify
netlify deploy --prod --dir=build

# 5. Follow prompts to connect your custom domain
```

---

## 📞 Support Resources

- **Netlify DNS**: https://docs.netlify.com/domains-https/custom-domains/
- **Render**: https://render.com/docs
- **Squarespace DNS**: https://support.squarespace.com/hc/en-us/articles/360002101888
- **DNS Checker**: https://www.whatsmydns.net/

---

## ✅ What's Your Domain Name?

Tell me your domain name and I can:
1. Give you exact DNS records to add
2. Help configure the deployment
3. Set up the correct CORS settings
4. Generate the right environment variables
