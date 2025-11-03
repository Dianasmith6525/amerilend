# AmeriLend - U.S. Loan Website

A comprehensive, secure, and compliant loan management platform designed specifically for U.S. customers. AmeriLend provides a full-featured solution for loan applications, processing, and management with integration to Plaid and Experian APIs.

## 🚀 Features

### Core Features
- **Secure User Registration & Authentication**
  - JWT-based authentication
  - Email verification
  - Password reset functionality
  - Role-based access control (User, Admin, Underwriter)

- **Loan Application System**
  - Multi-step application process
  - Document upload with verification
  - Real-time application status tracking
  - Multiple loan types (Personal, Auto, Home, Business, Student)

- **Income & Credit Verification**
  - Plaid API integration for income verification
  - Experian API integration for credit reports
  - Automated underwriting decisions
  - Manual review capabilities

- **Administrative Dashboard**
  - Application review and approval workflow
  - User management
  - Loan portfolio management
  - Comprehensive audit logging
  - Compliance reporting

### Security & Compliance
- **U.S. Lending Compliance**
  - TILA (Truth in Lending Act) compliance
  - Fair Credit Reporting Act compliance
  - Data encryption at rest and in transit
  - PCI DSS considerations

- **Security Features**
  - Rate limiting and DDoS protection
  - Input validation and sanitization
  - Secure file upload handling
  - Comprehensive audit trails

## 🛠 Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT tokens
- **Security**: Helmet, bcryptjs, express-rate-limit
- **File Upload**: Multer
- **Email**: Nodemailer
- **APIs**: Plaid SDK, Axios for Experian

### Frontend
- **Framework**: React 18 with TypeScript
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router DOM
- **State Management**: React Query
- **Forms**: React Hook Form with Yup validation
- **Styling**: Emotion (CSS-in-JS)
- **HTTP Client**: Axios

### Development Tools
- **Language**: TypeScript
- **Linting**: ESLint
- **Formatting**: Prettier
- **Process Management**: Nodemon, Concurrently

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/downloads)

### Required API Keys
- **Plaid API** credentials (Client ID, Secret, Public Key)
- **Experian API** credentials (API Key, Secret)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd amerilend
```

### 2. Install Node.js Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Database Setup
```bash
# Create PostgreSQL database
createdb amerilend_db

# Update database credentials in .env file (see step 4)
```

### 4. Environment Configuration
Create a `.env` file in the root directory based on `.env.example`:

```bash
cp .env.example .env
```

Update the following variables in `.env`:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=amerilend_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Secret (use a strong, random secret)
JWT_SECRET=your_very_secure_jwt_secret_here

# Plaid API Configuration
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_secret
PLAID_PUBLIC_KEY=your_plaid_public_key
PLAID_ENV=sandbox

# Experian API Configuration
EXPERIAN_API_KEY=your_experian_api_key
EXPERIAN_API_SECRET=your_experian_api_secret

# Email Configuration (for Gmail)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

### 5. Database Migration
```bash
# Start the server to automatically create tables
npm run server
```

## 🖥 Running the Application

### Development Mode
```bash
# Run both frontend and backend concurrently
npm run dev

# Or run separately:
# Backend only (port 5000)
npm run server

# Frontend only (port 3000)
npm run client
```

### Production Build
```bash
# Build the React frontend
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
amerilend/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── contexts/      # React contexts (Auth, etc.)
│   │   ├── pages/         # Page components
│   │   ├── theme/         # MUI theme configuration
│   │   └── ...
│   └── package.json
├── server/                # Node.js backend
│   ├── middleware/        # Express middleware
│   ├── models/           # Sequelize database models
│   ├── routes/           # API route handlers
│   └── index.js          # Server entry point
├── uploads/              # File upload storage
├── .env.example         # Environment variables template
├── .gitignore
├── package.json         # Backend dependencies and scripts
└── README.md
```

## 🔒 Security Features

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (User, Admin, Underwriter)
- Secure password hashing with bcrypt
- Email verification for new accounts

### Data Protection
- Input validation and sanitization
- SQL injection prevention via Sequelize ORM
- XSS protection with Helmet
- Rate limiting to prevent abuse
- Secure file upload handling

### Compliance
- Audit logging for all user actions
- Data encryption for sensitive information (SSN)
- Secure session management
- HTTPS enforcement in production

## 🧪 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password/:token` - Reset password

### Loan Management
- `GET /api/loans/applications` - Get user's loan applications
- `POST /api/loans/applications` - Create new loan application
- `PUT /api/loans/applications/:id` - Update loan application
- `POST /api/loans/applications/:id/submit` - Submit application
- `GET /api/loans` - Get user's loans
- `POST /api/loans/calculate` - Calculate loan payments

### Verification Services
- `POST /api/verification/plaid/link-token` - Create Plaid Link token
- `POST /api/verification/plaid/exchange-token` - Exchange token & verify income
- `POST /api/verification/credit-report` - Get credit report

### Admin Endpoints
- `GET /api/admin/dashboard` - Admin dashboard statistics
- `GET /api/admin/applications` - All loan applications
- `PUT /api/admin/applications/:id/review` - Review application
- `POST /api/admin/applications/:id/fund` - Fund approved loan
- `GET /api/admin/audit-logs` - Audit trail

## 🔧 Configuration

### Environment Variables
See `.env.example` for all available configuration options.

### Database Configuration
The application uses Sequelize ORM with PostgreSQL. Database models are automatically synchronized on startup.

### API Integration
- **Plaid**: Used for income verification and bank account linking
- **Experian**: Used for credit report retrieval (mocked in development)

## 🚀 Deployment

### Production Checklist
1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Configure production database
4. Set up proper SSL certificates
5. Configure email service
6. Set up production API keys
7. Enable rate limiting
8. Set up monitoring and logging

### Environment Setup
```bash
# Production environment variables
NODE_ENV=production
PORT=5000
# ... other production configs
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@amerilend.net or create an issue in the repository.

## ⚠️ Important Notes

- This is a demonstration project for educational purposes
- Ensure proper compliance review before using in production
- API integrations require valid credentials
- Follow all applicable federal and state lending regulations
- Implement proper security measures for production deployment

---

**AmeriLend** - Building trust through secure, compliant lending solutions.