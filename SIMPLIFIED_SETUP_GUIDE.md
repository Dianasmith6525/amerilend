# AmeriLend - Simplified Setup for Render Deployment

## Overview
This guide walks you through creating a clean, simplified AmeriLend project ready for deployment on Render.

## What We're Keeping
✅ User Authentication (JWT)
✅ Loan Application System
✅ Admin Dashboard
✅ PostgreSQL Database
✅ Email Notifications (Nodemailer)
✅ API Integrations (Plaid, Experian, Twilio)
✅ File Upload (Multer)
✅ Security (Helmet, Rate Limiting, Input Validation)

## What We're Removing
❌ Stripe Payment Processing
❌ Web3/Blockchain Integration (Solana, Bitcoin, etc.)
❌ Supabase
❌ Unnecessary test files and scripts
❌ Complex deployment scripts
❌ Demo/example files
❌ Unused middleware and utilities

---

## Step 1: Backup Current Project
```powershell
# Navigate to your project directory
cd C:\Users\USER\Amerilend

# Create a backup
Copy-Item . -Destination "..\Amerilend.backup" -Recurse

Write-Host "Backup created at: ..\Amerilend.backup" -ForegroundColor Green
```

---

## Step 2: Clean Up Dependencies

### Remove Unnecessary Packages
These are the packages to REMOVE from `package.json`:
- `@stripe/react-stripe-js`
- `@stripe/stripe-js`
- `@solana/web3.js`
- `@web3-react/core`
- `@web3-react/injected-connector`
- `@supabase/supabase-js`
- `bitcoinjs-lib`
- `bip32`, `bip39`
- `web3` library variants
- Any other crypto/blockchain libraries
- Test automation libraries

### Keep These Core Dependencies
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "pg": "^8.11.2",
    "sequelize": "^6.35.2",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.1.0",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "multer": "^1.4.5-lts.1",
    "nodemailer": "^6.9.7",
    "axios": "^1.6.2",
    "joi": "^17.11.0",
    "uuid": "^9.0.1"
  }
}
```

---

## Step 3: Update Server Files

### File Structure to Keep
```
server/
├── index.js                 # Main entry point
├── config/
│   └── database.js         # PostgreSQL config
├── controllers/
│   ├── authController.js
│   ├── loanController.js
│   └── adminController.js
├── models/
│   ├── User.js
│   ├── Loan.js
│   └── Document.js
├── routes/
│   ├── auth.js
│   ├── loans.js
│   └── admin.js
├── middleware/
│   ├── auth.js
│   └── validation.js
├── utils/
│   ├── logger.js
│   └── validators.js
└── services/
    ├── plaid.js           # Plaid integration
    ├── experian.js        # Experian integration
    ├── twilio.js          # Twilio integration
    └── email.js           # Email service
```

### DELETE These Files
- `test-*.js`
- `*-test.js`
- All payment integration files (Stripe, Authorize.net, Square)
- All crypto/Web3 integration files
- All complex deployment automation scripts

---

## Step 4: Update React Client

### Delete These Directories from `client/src/`:
- Any Stripe components
- Any Web3/crypto components
- Any Supabase integration components
- Demo/test pages

### Keep These Components
```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   └── ForgotPassword.js
│   ├── LoanApplication/
│   │   ├── ApplicationForm.js
│   │   ├── DocumentUpload.js
│   │   └── ReviewPage.js
│   ├── Dashboard/
│   │   ├── UserDashboard.js
│   │   └── AdminDashboard.js
│   └── Common/
│       ├── Header.js
│       ├── Footer.js
│       └── Navigation.js
├── pages/
│   ├── HomePage.js
│   ├── ApplicationPage.js
│   └── DashboardPage.js
├── services/
│   └── api.js              # API calls to backend
├── styles/
│   └── index.css
└── App.js
```

---

## Step 5: Create Render Configuration

### Copy These Files to Root:
1. `render.yaml` - Render deployment config
2. `Procfile` - Process file
3. `.env.example` - Environment variables template

### Create render.yaml
See the provided `render.yaml` file

### Create .env.example
See the provided `.env.example.clean` file

---

## Step 6: Update Environment Variables

### Local Development (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/amerilend
NODE_ENV=development
PORT=5000
JWT_SECRET=dev_secret_key_change_in_production
PLAID_CLIENT_ID=your_id
PLAID_SECRET=your_secret
EXPERIAN_API_KEY=your_key
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
REACT_APP_API_URL=http://localhost:5000
```

### Render Production Environment
Set these in Render Dashboard under Environment Variables:
- `DATABASE_URL` - PostgreSQL connection from Render database
- `NODE_ENV=production`
- `PORT=5000`
- `JWT_SECRET` - Generate a strong random string
- `PLAID_CLIENT_ID` - From Plaid dashboard
- `PLAID_SECRET` - From Plaid dashboard
- `EXPERIAN_API_KEY` - From Experian dashboard
- `TWILIO_ACCOUNT_SID` - From Twilio console
- `TWILIO_AUTH_TOKEN` - From Twilio console
- `TWILIO_PHONE_NUMBER` - Your Twilio phone number

---

## Step 7: Update server/index.js

Create a clean, minimal server entry point:

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/loans', require('./routes/loans'));
app.use('/api/admin', require('./routes/admin'));

// Serve React Build in Production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('../client/build'));
  app.get('*', (req, res) => {
    res.sendFile('../client/build/index.html');
  });
}

// Error Handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

## Step 8: Deploy to Render

### Option A: Using render.yaml
1. Push your cleaned repository to GitHub
2. Go to https://dashboard.render.com
3. Click "New +"
4. Select "Blueprint"
5. Connect your GitHub repository
6. Render will automatically detect `render.yaml`
7. Configure environment variables in the dashboard
8. Deploy

### Option B: Manual Setup
1. Create a new Web Service
2. Connect your GitHub repository
3. Set Build Command:
   ```
   npm install && cd client && npm install && npm run build
   ```
4. Set Start Command:
   ```
   npm start
   ```
5. Add PostgreSQL database as a service
6. Set environment variables
7. Deploy

---

## Step 9: Database Setup

### Create Tables
Connect to PostgreSQL on Render and run migrations:

```sql
-- Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(100),
  lastName VARCHAR(100),
  role VARCHAR(20) DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Loans Table
CREATE TABLE loans (
  id SERIAL PRIMARY KEY,
  userId INTEGER NOT NULL REFERENCES users(id),
  amount DECIMAL(12, 2) NOT NULL,
  purpose VARCHAR(100),
  status VARCHAR(50) DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents Table
CREATE TABLE documents (
  id SERIAL PRIMARY KEY,
  loanId INTEGER NOT NULL REFERENCES loans(id),
  filename VARCHAR(255),
  url VARCHAR(500),
  verified BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Step 10: Testing Before Deployment

### Local Testing
```powershell
# Install dependencies
npm install
cd client
npm install
cd ..

# Start development server
npm run dev

# Test API endpoints
# GET http://localhost:5000/api/health
```

### Pre-deployment Checklist
- [ ] All dependencies installed
- [ ] Environment variables set locally
- [ ] Database migrations run
- [ ] Server starts without errors
- [ ] React builds successfully
- [ ] API endpoints responding
- [ ] No unused files or dependencies
- [ ] GitHub repository up to date

---

## Step 11: Post-Deployment

### Verify Render Deployment
1. Check Render dashboard for deployment status
2. Test health endpoint: `https://your-app.onrender.com/api/health`
3. Test frontend loading
4. Set up custom domain (optional)

### Monitor Logs
- View Render logs for any errors
- Set up error tracking (Sentry, LogRocket)
- Monitor database connections

---

## Common Issues & Solutions

### Issue: Build fails on Render
**Solution**: Ensure `client` directory has its own `package.json` and can build independently.

### Issue: Database connection fails
**Solution**: Verify DATABASE_URL format: `postgresql://user:password@host:port/dbname`

### Issue: React not serving
**Solution**: Ensure build command creates `/client/build` directory, and start command serves it.

### Issue: Environment variables not recognized
**Solution**: Restart Render deployment after setting variables.

---

## File Cleanup Checklist

Delete these directories:
- [ ] `test/` (if exists)
- [ ] `crypto-examples/` (if exists)
- [ ] `payment-testing/` (if exists)
- [ ] `web3-integration/` (if exists)
- [ ] `blockchain/` (if exists)
- [ ] Any `example-*` or `test-*` files

Delete these files:
- [ ] `*-test.js`
- [ ] `*-stripe-*.js`
- [ ] `*-crypto-*.js`
- [ ] `*-web3-*.js`
- [ ] Old deployment guides (except DEPLOYMENT_GUIDE.md)
- [ ] Backup shell scripts
- [ ] Demo HTML files

---

## Next Steps

1. Backup your current project
2. Follow the cleanup steps above
3. Test locally
4. Push to GitHub
5. Deploy to Render
6. Monitor for issues

For detailed information, see individual documentation files.
