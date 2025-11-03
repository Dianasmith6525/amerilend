const { Client } = require('pg');

async function inspectColumns() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    password: 'Olami6525$',
    port: 5433,
    database: 'amerilend_db',
  });
  try {
    await client.connect();
    const res = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'processing_fees';`);
    console.log('Columns in processing_fees:', res.rows.map(r => r.column_name));
  } catch (err) {
    console.error('❌ Error inspecting columns:', err.message);
  } finally {
    await client.end();
  }
}

inspectColumns();
