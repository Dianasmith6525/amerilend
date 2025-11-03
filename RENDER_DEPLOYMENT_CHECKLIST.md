# Quick Deployment Checklist for Render

## Pre-Cleanup
- [ ] Backup existing project: `Copy-Item . -Destination "..\Amerilend.backup" -Recurse`
- [ ] Commit current state to git (optional)

## Step 1: Run Cleanup Script
```powershell
.\cleanup-project.ps1
```

## Step 2: Update Dependencies
- [ ] Open `package.json`
- [ ] Remove these packages:
  - stripe, @stripe/*
  - @solana/web3.js
  - @web3-react/*
  - @supabase/supabase-js
  - bitcoinjs-lib
  - bip32, bip39
  - Any other crypto/blockchain libraries
- [ ] Keep only essentials (see SIMPLIFIED_SETUP_GUIDE.md)
- [ ] Run: `npm install`
- [ ] Run: `cd client && npm install`

## Step 3: Clean Server Code
- [ ] Keep only essential controllers: auth, loans, admin
- [ ] Delete: all payment files, Web3 services, crypto utilities
- [ ] Keep: Plaid, Experian, Twilio, Email services
- [ ] Update `server/index.js` with minimal setup

## Step 4: Clean Client Code
- [ ] Delete unused components (Stripe, Web3, crypto UI)
- [ ] Keep: Auth components, Loan forms, Dashboard
- [ ] Update API calls to match new backend routes
- [ ] Test React build: `npm run build`

## Step 5: Environment Configuration
- [ ] Copy `.env.example.clean` to `.env`
- [ ] Fill in local development values
- [ ] Copy `render.yaml` to project root
- [ ] Copy `Procfile.simple` to `Procfile`

## Step 6: Local Testing
```powershell
npm install
cd client
npm install
cd ..
npm run dev
```

Visit:
- Frontend: http://localhost:3000
- API Health: http://localhost:5000/api/health

## Step 7: Prepare GitHub
- [ ] Commit all changes: `git add . && git commit -m "Simplified for Render deployment"`
- [ ] Push to main: `git push origin main`

## Step 8: Deploy to Render

### Option A: Using render.yaml (Recommended)
1. Go to https://dashboard.render.com
2. Click "New +" → "Blueprint"
3. Connect GitHub repo
4. Select `render.yaml`
5. Configure environment variables:
   - DATABASE_URL (will be set by Render PostgreSQL service)
   - JWT_SECRET (generate strong random string)
   - PLAID_CLIENT_ID
   - PLAID_SECRET
   - EXPERIAN_API_KEY
   - TWILIO_ACCOUNT_SID
   - TWILIO_AUTH_TOKEN
   - TWILIO_PHONE_NUMBER
   - NODE_ENV=production
6. Click "Deploy"

### Option B: Manual Web Service
1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect GitHub repo
4. Fill in:
   - **Name**: amerilend-api
   - **Region**: Choose closest to you
   - **Branch**: main
   - **Build Command**: `npm install && cd client && npm install && npm run build`
   - **Start Command**: `npm start`
5. Select PostgreSQL instance (create one if needed)
6. Add environment variables (see list above)
7. Click "Create Web Service"

## Step 9: Post-Deployment Verification
- [ ] Health check: https://your-app.onrender.com/api/health
- [ ] Frontend loads: https://your-app.onrender.com
- [ ] Check Render logs for errors
- [ ] Test login functionality
- [ ] Verify database connection

## Environment Variables Reference

### Local (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/amerilend
NODE_ENV=development
PORT=5000
JWT_SECRET=dev_secret_change_in_production
PLAID_CLIENT_ID=your_id
PLAID_SECRET=your_secret
PLAID_ENV=sandbox
EXPERIAN_API_KEY=your_key
EXPERIAN_USERNAME=your_username
EXPERIAN_PASSWORD=your_password
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_password
REACT_APP_API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000
```

### Render (Production)
- Set in Render Dashboard Environment Variables
- DATABASE_URL will be auto-configured if using Render PostgreSQL
- Everything else must be manually set

## Troubleshooting

### Build fails
- Check `client/package.json` exists
- Verify build command creates `/client/build`
- Check for syntax errors: `cd client && npm run build`

### Deployment fails
- Check logs in Render dashboard
- Verify all required environment variables are set
- Check PostgreSQL connection string format

### App not loading
- Verify `npm start` works locally
- Check that React build is being served
- Verify CORS settings

### Database connection fails
- Verify DATABASE_URL format
- Test connection locally first
- Check PostgreSQL is running

## Important Notes
1. **First deployment takes 10-15 minutes** - Node dependencies are large
2. **Keep backup** - Save the backup folder for reference
3. **Test locally first** - Always test with `npm run dev` before pushing
4. **Monitor logs** - Check Render logs for any runtime errors
5. **API keys on Render** - Use Render's environment variable system, never commit keys

## Files Created for This Process
- ✓ `package.json.simple` - Simplified dependencies
- ✓ `render.yaml` - Render deployment config
- ✓ `.env.example.clean` - Environment template
- ✓ `Procfile.simple` - Process file
- ✓ `SIMPLIFIED_SETUP_GUIDE.md` - Detailed guide
- ✓ `cleanup-project.ps1` - Cleanup script
- ✓ `RENDER_DEPLOYMENT_CHECKLIST.md` - This file

## Support
For issues during deployment:
1. Check Render documentation: https://render.com/docs
2. Review logs in Render dashboard
3. Test locally with same configuration
4. Verify all environment variables are set correctly
