const { Client } = require('pg');

async function addUserIdColumnExact() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    password: 'Olami6525$',
    port: 5433,
    database: 'amerilend_db',
  });
  try {
    await client.connect();
    await client.query('ALTER TABLE processing_fees ADD COLUMN IF NOT EXISTS "userId" INTEGER;');
    console.log('✅ "userId" column added with exact case!');
  } catch (err) {
    console.error('❌ Error adding "userId" column:', err.message);
  } finally {
    await client.end();
  }
}

addUserIdColumnExact();
