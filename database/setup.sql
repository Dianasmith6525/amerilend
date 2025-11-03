-- AmeriLend Database Setup
-- This file contains the database setup instructions and initial data

-- Create database (run this as postgres superuser)
-- CREATE DATABASE amerilend_db;
-- CREATE USER amerilend_user WITH PASSWORD 'secure_password';
-- GRANT ALL PRIVILEGES ON DATABASE amerilend_db TO amerilend_user;

-- The following tables will be automatically created by Sequelize
-- This is for reference only

/*
Users Table:
- id (UUID, Primary Key)
- firstName (VARCHAR(50))
- lastName (VARCHAR(50))
- email (VARCHAR(255), Unique)
- password (VARCHAR(255), Hashed)
- phone (VARCHAR(20))
- ssn (VARCHAR(255), Encrypted)
- dateOfBirth (DATE)
- address (JSONB)
- employmentStatus (ENUM)
- annualIncome (DECIMAL)
- role (ENUM: user, admin, underwriter)
- isVerified (BOOLEAN)
- isActive (BOOLEAN)
- timestamps

Loan Applications Table:
- id (UUID, Primary Key)
- userId (UUID, Foreign Key)
- loanType (ENUM)
- requestedAmount (DECIMAL)
- loanPurpose (TEXT)
- status (ENUM)
- creditScore (INTEGER)
- approvedAmount (DECIMAL)
- interestRate (DECIMAL)
- termMonths (INTEGER)
- timestamps

Loans Table:
- id (UUID, Primary Key)
- userId (UUID, Foreign Key)
- applicationId (UUID, Foreign Key)
- loanNumber (VARCHAR, Unique)
- principalAmount (DECIMAL)
- currentBalance (DECIMAL)
- status (ENUM)
- timestamps

Documents Table:
- id (UUID, Primary Key)
- userId (UUID, Foreign Key)
- applicationId (UUID, Foreign Key)
- documentType (ENUM)
- fileName (VARCHAR)
- filePath (VARCHAR)
- isVerified (BOOLEAN)
- timestamps

Credit Reports Table:
- id (UUID, Primary Key)
- applicationId (UUID, Foreign Key)
- creditScore (INTEGER)
- reportData (JSONB)
- reportProvider (ENUM)
- timestamps

Income Verifications Table:
- id (UUID, Primary Key)
- applicationId (UUID, Foreign Key)
- verificationMethod (ENUM)
- monthlyIncome (DECIMAL)
- annualIncome (DECIMAL)
- status (ENUM)
- timestamps

Audit Logs Table:
- id (UUID, Primary Key)
- userId (UUID, Foreign Key)
- action (VARCHAR)
- resourceType (VARCHAR)
- resourceId (UUID)
- oldValues (JSONB)
- newValues (JSONB)
- ipAddress (INET)
- timestamps
*/

-- Insert sample admin user (password: Admin123!)
-- Note: This will be created automatically by the application
-- The password hash shown here is for reference only

INSERT INTO users (
  id,
  first_name,
  last_name,
  email,
  password,
  phone,
  ssn,
  date_of_birth,
  address,
  employment_status,
  annual_income,
  role,
  is_verified,
  is_active
) VALUES (
  gen_random_uuid(),
  'Admin',
  'User',
  'admin@amerilend.net',
  '$2a$12$example_hash_for_Admin123!',
  '+1-555-0123',
  '$2a$12$example_encrypted_ssn',
  '1980-01-01',
  '{"street": "123 Admin St", "city": "Washington", "state": "DC", "zipCode": "20001"}',
  'employed',
  75000.00,
  'admin',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

-- Create indexes for better performance
-- These will be created automatically by Sequelize

/*
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_loan_applications_user_id ON loan_applications(user_id);
CREATE INDEX idx_loan_applications_status ON loan_applications(status);
CREATE INDEX idx_loans_user_id ON loans(user_id);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_application_id ON documents(application_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
*/