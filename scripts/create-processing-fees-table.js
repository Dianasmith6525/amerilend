const { Client } = require('pg');

async function createProcessingFeesTable() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    password: 'Olami6525$',
    port: 5433,
    database: 'amerilend_db',
  });
  try {
    await client.connect();
    await client.query(`CREATE TABLE IF NOT EXISTS processing_fees (
      id SERIAL PRIMARY KEY,
      application_id INTEGER,
      user_id INTEGER,
      loan_amount NUMERIC,
      fee_percentage NUMERIC,
      fee_amount NUMERIC,
      status VARCHAR(50),
      payment_method VARCHAR(50),
      payment_transaction_id VARCHAR(255),
      payment_processor_response TEXT,
      paid_at TIMESTAMP,
      payment_attempts INTEGER,
      max_payment_attempts INTEGER,
      last_payment_attempt TIMESTAMP,
      payment_failure_reason TEXT,
      crypto_wallet_address VARCHAR(255),
      crypto_transaction_hash VARCHAR(255),
      crypto_network VARCHAR(50),
      crypto_amount NUMERIC,
      crypto_rate NUMERIC,
      crypto_confirmations INTEGER,
      crypto_required_confirmations INTEGER,
      authorize_net_transaction_id VARCHAR(255),
      authorize_net_auth_code VARCHAR(255),
      authorize_net_avs_response VARCHAR(255),
      authorize_net_cvv_response VARCHAR(255),
      due_date TIMESTAMP,
      expires_at TIMESTAMP,
      reminders_sent INTEGER,
      last_reminder_sent TIMESTAMP,
      waived_by INTEGER,
      waived_reason TEXT,
      waived_at TIMESTAMP,
      refund_transaction_id VARCHAR(255),
      refunded_at TIMESTAMP,
      refund_reason TEXT,
      notes TEXT,
      metadata JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP
    );`);
    console.log('✅ processing_fees table created or already exists!');
  } catch (err) {
    console.error('❌ Error creating table:', err.message);
  } finally {
    await client.end();
  }
}

createProcessingFeesTable();
