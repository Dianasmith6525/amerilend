
-- AmeriLend Database Performance Indexes
-- Performance optimization for high-traffic queries

-- User Authentication Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_users_last_login ON users(last_login_at);

-- Loan Application Indexes
CREATE INDEX IF NOT EXISTS idx_loans_user_id ON loan_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loan_applications(status);
CREATE INDEX IF NOT EXISTS idx_loans_amount ON loan_applications(loan_amount);
CREATE INDEX IF NOT EXISTS idx_loans_created_at ON loan_applications(created_at);
CREATE INDEX IF NOT EXISTS idx_loans_updated_at ON loan_applications(updated_at);
CREATE INDEX IF NOT EXISTS idx_loans_status_created ON loan_applications(status, created_at);

-- Document Management Indexes
CREATE INDEX IF NOT EXISTS idx_documents_loan_id ON documents(loan_application_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(document_type);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(verification_status);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_at ON documents(uploaded_at);

-- Payment Indexes
CREATE INDEX IF NOT EXISTS idx_payments_loan_id ON payments(loan_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_due_date ON payments(due_date);
CREATE INDEX IF NOT EXISTS idx_payments_amount ON payments(amount);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- Communication Indexes
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_loan_id ON messages(loan_application_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);

-- Notification Indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- Audit Trail Indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit_logs(table_name);

-- Composite Indexes for Complex Queries
CREATE INDEX IF NOT EXISTS idx_loans_user_status ON loan_applications(user_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_loan_status ON payments(loan_id, status);
CREATE INDEX IF NOT EXISTS idx_documents_loan_type ON documents(loan_application_id, document_type);
CREATE INDEX IF NOT EXISTS idx_messages_user_loan ON messages(user_id, loan_application_id);

-- Performance Indexes for Reporting
CREATE INDEX IF NOT EXISTS idx_loans_amount_status_date ON loan_applications(loan_amount, status, created_at);
CREATE INDEX IF NOT EXISTS idx_payments_amount_date ON payments(amount, created_at);
CREATE INDEX IF NOT EXISTS idx_users_registration_date ON users(created_at, status);

-- Full-text Search Indexes
CREATE INDEX IF NOT EXISTS idx_users_search ON users USING gin(to_tsvector('english', first_name || ' ' || last_name || ' ' || email));
CREATE INDEX IF NOT EXISTS idx_loans_search ON loan_applications USING gin(to_tsvector('english', purpose || ' ' || notes));

-- Partial Indexes for Active Records
CREATE INDEX IF NOT EXISTS idx_active_loans ON loan_applications(status, created_at) WHERE status IN ('pending', 'under_review', 'approved');
CREATE INDEX IF NOT EXISTS idx_active_users ON users(last_login_at) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_pending_documents ON documents(uploaded_at) WHERE verification_status = 'pending';

-- Performance Statistics Update
ANALYZE users;
ANALYZE loan_applications;
ANALYZE documents;
ANALYZE payments;
ANALYZE messages;
ANALYZE notifications;
ANALYZE audit_logs;
