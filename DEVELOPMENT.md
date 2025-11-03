# AmeriLend Development Guide

## 🚀 Quick Start (Prerequisites Required)

**⚠️ Important**: Before proceeding, you must install Node.js and PostgreSQL.

### 1. Install Node.js
Download and install Node.js (v16 or higher) from [nodejs.org](https://nodejs.org/)

After installation, verify:
```bash
node --version
npm --version
```

### 2. Install PostgreSQL
Download and install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/)

### 3. Project Setup
```bash
# 1. Install backend dependencies
npm install

# 2. Install frontend dependencies
cd client
npm install
cd ..

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your database credentials and API keys

# 4. Create PostgreSQL database
createdb amerilend_db

# 5. Start development servers
npm run dev
```

## 📋 Development Tasks

### Backend Development
- **Models**: Located in `server/models/` - Sequelize database models
- **Routes**: Located in `server/routes/` - API endpoint handlers
- **Middleware**: Located in `server/middleware/` - Authentication, validation, etc.

### Frontend Development
- **Components**: Located in `client/src/components/` - Reusable UI components
- **Pages**: Located in `client/src/pages/` - Page-level components
- **Contexts**: Located in `client/src/contexts/` - React context providers

### Key Features to Implement
1. **User Registration Form** (`client/src/pages/auth/RegisterPage.tsx`)
2. **Login Form** (`client/src/pages/auth/LoginPage.tsx`)
3. **Loan Application Form** (`client/src/pages/loans/LoanApplicationPage.tsx`)
4. **Admin Dashboard** (`client/src/pages/admin/AdminDashboard.tsx`)
5. **Document Upload** (`client/src/pages/documents/DocumentsPage.tsx`)

## 🔧 API Integration

### Plaid Integration (Income Verification)
1. Sign up at [plaid.com](https://plaid.com)
2. Get API credentials
3. Update `.env` file with Plaid credentials

### Experian Integration (Credit Reports)
1. Contact Experian for API access
2. Currently using mock data for development

## 🗄️ Database Management

### Running Migrations
The application automatically creates tables on startup using Sequelize.

### Viewing Data
Use any PostgreSQL client:
- pgAdmin
- DBeaver
- Command line: `psql -d amerilend_db`

## 🧪 Testing

### Running Tests
```bash
# Backend tests
npm test

# Frontend tests
cd client
npm test
```

### Manual Testing
1. Start the development server: `npm run dev`
2. Frontend: http://localhost:3000
3. Backend API: http://localhost:5000
4. Test API endpoints with Postman or curl

## 🔒 Security Considerations

### Development Environment
- Use test API keys only
- Never commit real credentials
- Use localhost for all development

### Production Deployment
- Use environment variables for all secrets
- Enable HTTPS
- Set up proper database security
- Configure rate limiting
- Set up monitoring and logging

## 📚 Resources

### Documentation
- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://reactjs.org/)
- [Material-UI Docs](https://mui.com/)
- [Sequelize Docs](https://sequelize.org/)
- [Plaid API Docs](https://plaid.com/docs/)

### U.S. Lending Compliance
- [Truth in Lending Act (TILA)](https://www.consumerfinance.gov/rules-policy/regulations/1026/)
- [Fair Credit Reporting Act](https://www.ftc.gov/enforcement/rules/rulemaking-regulatory-reform-proceedings/fair-credit-reporting-act)
- [CFPB Guidance](https://www.consumerfinance.gov/)

## 🐛 Troubleshooting

### Common Issues

**Node.js not found:**
- Install Node.js from nodejs.org
- Restart your terminal/VS Code

**Database connection errors:**
- Ensure PostgreSQL is running
- Check database credentials in `.env`
- Verify database exists: `psql -l`

**Port already in use:**
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 3000
npx kill-port 3000
```

**Module not found errors:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# For frontend
cd client
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Next Steps

1. **Install Prerequisites**: Node.js and PostgreSQL
2. **Set up Development Environment**: Follow the Quick Start guide
3. **Implement Core Features**: Start with user authentication
4. **Test API Integration**: Set up Plaid sandbox
5. **Deploy to Production**: Follow deployment checklist in README.md

---

For additional help, refer to the main README.md file or create an issue in the repository.