# AmeriLend - Quick Start (Simplified Version)

## TL;DR - Get Running in 5 Minutes

### 1. Install Dependencies
```powershell
npm install
cd client
npm install
cd ..
```

### 2. Set Up Local Database
Create PostgreSQL database named `amerilend`:
```sql
CREATE DATABASE amerilend;
```

### 3. Create .env File
```
DATABASE_URL=postgresql://user:password@localhost:5432/amerilend
NODE_ENV=development
PORT=5000
JWT_SECRET=your-secret-key-here
PLAID_CLIENT_ID=your-plaid-id
PLAID_SECRET=your-plaid-secret
EXPERIAN_API_KEY=your-experian-key
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
REACT_APP_API_URL=http://localhost:5000
```

### 4. Run Development Server
```powershell
npm run dev
```

### 5. Access Application
- Frontend: http://localhost:3000
- API Health: http://localhost:5000/api/health

---

## Project Structure

```
amerilend/
├── server/                 # Node.js/Express backend
│   ├── index.js           # Main server file
│   ├── controllers/        # Business logic
│   ├── models/             # Database models
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth, validation
│   ├── services/           # External APIs
│   └── utils/              # Helper functions
│
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API calls
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   └── package.json
│
├── database/               # Database migrations
├── package.json            # Root dependencies
├── .env                    # Local environment (git ignored)
├── render.yaml             # Render deployment config
└── README.md
```

---

## Available Commands

### Development
```powershell
# Start both server and client (concurrently)
npm run dev

# Start only server
npm run server

# Start only client
npm run client
```

### Production
```powershell
# Build React app for production
npm run build

# Start production server
npm start
```

### Testing
```powershell
# Run tests
npm test

# Run specific test file
npm test -- filename.test.js
```

---

## Core Features Included

✅ **User Authentication**
- Registration
- Login
- JWT tokens
- Password reset

✅ **Loan Application**
- Multi-step form
- Document upload
- Status tracking
- Income verification (Plaid)
- Credit check (Experian)

✅ **Admin Dashboard**
- Application review
- User management
- Approval/denial workflow
- Reporting

✅ **Notifications**
- Email (Nodemailer)
- SMS (Twilio)
- Status updates

✅ **Security**
- Rate limiting
- Input validation
- CORS protection
- Helmet security headers

---

## API Endpoints (Core Routes)

### Authentication
```
POST   /api/auth/register      - Create new user
POST   /api/auth/login         - User login
POST   /api/auth/refresh       - Refresh JWT token
POST   /api/auth/logout        - User logout
```

### Loans
```
GET    /api/loans              - Get user's loans
POST   /api/loans              - Create new loan application
GET    /api/loans/:id          - Get specific loan
PUT    /api/loans/:id          - Update loan
POST   /api/loans/:id/upload   - Upload documents
```

### Admin
```
GET    /api/admin/loans        - View all applications (admin only)
PUT    /api/admin/loans/:id    - Update application status
GET    /api/admin/users        - Manage users
```

### Health
```
GET    /api/health             - Health check
```

---

## Environment Variables

### Required (Must Set)
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `PLAID_CLIENT_ID` - From Plaid dashboard
- `PLAID_SECRET` - From Plaid dashboard
- `EXPERIAN_API_KEY` - From Experian dashboard

### Optional
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - development/production
- `TWILIO_ACCOUNT_SID` - For SMS notifications
- `TWILIO_AUTH_TOKEN` - For SMS notifications
- `TWILIO_PHONE_NUMBER` - For SMS notifications

---

## Troubleshooting

### "Cannot connect to database"
```powershell
# Check PostgreSQL is running
# Verify DATABASE_URL is correct
# Test connection: psql your_connection_string
```

### "npm install fails"
```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
Remove-Item -Recurse node_modules
npm install
```

### "Port 5000 already in use"
```powershell
# Kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

### "React won't start"
```powershell
# Clear React cache
cd client
npm cache clean --force
Remove-Item -Recurse node_modules
npm install
npm start
```

---

## Deployment to Render

### 1. Push to GitHub
```powershell
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### 2. On Render Dashboard
- Create new service from GitHub repo
- Set environment variables (see RENDER_DEPLOYMENT_CHECKLIST.md)
- Deploy

### 3. Test Deployed App
```
https://your-app.onrender.com/api/health
https://your-app.onrender.com
```

---

## Next Steps

1. Read `SIMPLIFIED_SETUP_GUIDE.md` for detailed setup
2. Review `RENDER_DEPLOYMENT_CHECKLIST.md` before deployment
3. Check `CLEAN_SETUP_PLAN.md` for what was removed
4. Configure API keys in Render environment variables
5. Deploy when ready!

---

## Resources

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Render Docs](https://render.com/docs)
- [Plaid Integration](https://plaid.com/docs/)
- [Experian API](https://developer.experian.com/)
- [Twilio SMS](https://www.twilio.com/docs/sms)

---

## Support & Questions

For deployment issues, check Render documentation and logs in the Render dashboard.
For code issues, review the detailed guides included in the project.

Good luck with your deployment! 🚀
