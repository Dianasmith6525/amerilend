# 🎯 AmeriLend.net Deployment Checklist

## ✅ Completed

- [x] Production environment file created (`.env.production`)
- [x] Fixed hardcoded localhost URLs in:
  - [x] PremiumLoginPage.tsx
  - [x] PremiumRegisterPage.tsx  
  - [x] PreQualificationChecker.tsx
- [x] Production build completed (200.94 KB gzipped)
- [x] Railway CLI installed
- [x] API URL configured: `https://amerilend-api.onrender.com`

## 📋 Next Steps (Do These Now!)

### 1. Push to GitHub (Required for Render/Netlify)

```powershell
cd C:\Users\USER\Amerilend

git init
git add .
git commit -m "Production deployment for amerilend.net"

# Create repo at: https://github.com/new
# Name: amerilend
# Then:
git remote add origin https://github.com/YOUR_USERNAME/amerilend.git
git branch -M main
git push -u origin main
```

### 2. Deploy Backend to Render

1. Go to: **https://render.com**
2. Sign up with GitHub
3. New + → Web Service
4. Select `amerilend` repo
5. Configure:
   - Name: `amerilend-api`
   - Runtime: Node
   - Build: `npm install`
   - Start: `node server/index.js`
   - Instance: Free

6. Add environment variables (see DEPLOY_AMERILEND_NET.md)

7. Create PostgreSQL database
8. Connect database URL

### 3. Deploy Frontend to Netlify

**Easiest Way:**
1. Go to: **https://app.netlify.com**
2. Drag `C:\Users\USER\Amerilend\client\build` folder
3. Done!

**OR with CLI:**
```powershell
netlify login
cd C:\Users\USER\Amerilend\client
netlify deploy --prod --dir=build
```

### 4. Connect Custom Domain

**In Netlify:**
- Site settings → Add domain → `amerilend.net`
- Get DNS records

**In Squarespace:**
- Login → Settings → Domains → amerilend.net → DNS
- Add A record: `@ → 75.2.60.5`
- Add CNAME: `www → your-site.netlify.app`

### 5. Enable HTTPS

- Netlify automatically provisions SSL
- Enable "Force HTTPS"
- Wait 1-2 minutes

## 🎉 Your Site Will Be Live At

- **https://amerilend.net**
- **https://www.amerilend.net**

## 📁 Files Ready for Deployment

- `client/build/` - Frontend production build (200.94 KB)
- `client/.env.production` - Production API URL
- `server/` - Backend code
- `DEPLOY_AMERILEND_NET.md` - Complete deployment guide

## 🔑 API Keys You'll Need

Get these before deploying backend:

1. **SendGrid** (Email): https://signup.sendgrid.com
2. **Twilio** (SMS): https://www.twilio.com/try-twilio  
3. **Authorize.Net** (Payments): https://www.authorize.net

## ⏱️ Total Time Estimate

- GitHub push: 2 minutes
- Render backend: 5 minutes
- PostgreSQL setup: 3 minutes
- Netlify frontend: 2 minutes
- DNS configuration: 5 minutes
- **Total: ~17 minutes**

DNS propagation: 30 minutes - 2 hours

## 📖 Full Guide

See `DEPLOY_AMERILEND_NET.md` for detailed step-by-step instructions!

---

**Ready to deploy?** Start with Step 1 above! 🚀
