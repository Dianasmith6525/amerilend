// Minimal server test to isolate the crash issue
const express = require('express');
const app = express();
const PORT = 5000;

console.log('🧪 Starting minimal test server...');

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Minimal server working' });
});

const server = app.listen(PORT, () => {
  console.log(`✅ Minimal server running on port ${PORT}`);
  console.log(`📍 Test: http://localhost:${PORT}/api/health`);
});

server.on('error', (error) => {
  console.error('❌ Server error:', error);
});

// Prevent process from exiting
process.on('SIGINT', () => {
  console.log('\n🛑 Server shutting down...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

console.log('⏳ Server should stay alive. Press Ctrl+C to stop.');
