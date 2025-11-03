const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Use DATABASE_URL if available (Supabase), otherwise use individual components
let sequelize;
if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      paranoid: true
    },
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: 5432,
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      define: {
        timestamps: true,
        underscored: true,
        paranoid: true
      },
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      }
    }
  );
}

// Import models
const User = require('./User')(sequelize, Sequelize.DataTypes);
const Loan = require('./Loan')(sequelize, Sequelize.DataTypes);
const LoanApplication = require('./LoanApplication')(sequelize, Sequelize.DataTypes);
const Document = require('./Document')(sequelize, Sequelize.DataTypes);
const CreditReport = require('./CreditReport')(sequelize, Sequelize.DataTypes);
const IncomeVerification = require('./IncomeVerification')(sequelize, Sequelize.DataTypes);
const AuditLog = require('./AuditLog')(sequelize, Sequelize.DataTypes);
const SecurityLog = require('./SecurityLog')(sequelize, Sequelize.DataTypes);
const LoginAttempt = require('./LoginAttempt')(sequelize, Sequelize.DataTypes);
const ProcessingFee = require('./ProcessingFee')(sequelize, Sequelize.DataTypes);

// Define associations
User.hasMany(Loan, { foreignKey: 'user_id', as: 'loans' });
Loan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(LoanApplication, { foreignKey: 'user_id', as: 'applications' });
LoanApplication.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

LoanApplication.hasOne(Loan, { foreignKey: 'application_id', as: 'loan' });
Loan.belongsTo(LoanApplication, { foreignKey: 'application_id', as: 'application' });

LoanApplication.hasMany(Document, { foreignKey: 'application_id', as: 'documents' });
Document.belongsTo(LoanApplication, { foreignKey: 'application_id', as: 'application' });

User.hasMany(Document, { foreignKey: 'user_id', as: 'documents' });
Document.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

LoanApplication.hasOne(CreditReport, { foreignKey: 'application_id', as: 'creditReport' });
CreditReport.belongsTo(LoanApplication, { foreignKey: 'application_id', as: 'application' });

LoanApplication.hasOne(IncomeVerification, { foreignKey: 'application_id', as: 'incomeVerification' });
IncomeVerification.belongsTo(LoanApplication, { foreignKey: 'application_id', as: 'application' });

// Processing Fee associations
LoanApplication.hasOne(ProcessingFee, { foreignKey: 'applicationId', as: 'processingFee' });
ProcessingFee.belongsTo(LoanApplication, { foreignKey: 'applicationId', as: 'application' });

User.hasMany(ProcessingFee, { foreignKey: 'userId', as: 'processingFees' });
ProcessingFee.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(AuditLog, { foreignKey: 'user_id', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Security associations
User.hasMany(SecurityLog, { foreignKey: 'userId', as: 'securityLogs' });
SecurityLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(LoginAttempt, { foreignKey: 'userId', as: 'loginAttempts' });
LoginAttempt.belongsTo(User, { foreignKey: 'userId', as: 'user' });

const db = {
  sequelize,
  Sequelize,
  User,
  Loan,
  LoanApplication,
  Document,
  CreditReport,
  IncomeVerification,
  AuditLog,
  SecurityLog,
  LoginAttempt,
  ProcessingFee
};

module.exports = db;