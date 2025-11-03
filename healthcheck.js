const http = require('http');
const https = require('https');

/**
 * Health check script for production deployment
 * Verifies application is running and responding properly
 */

const config = {
  protocol: process.env.NODE_ENV === 'production' ? 'https' : 'http',
  hostname: process.env.HEALTH_CHECK_HOST || 'localhost',
  port: process.env.HEALTH_CHECK_PORT || process.env.PORT || 5000,
  path: '/api/health',
  timeout: 5000
};

const client = config.protocol === 'https' ? https : http;

console.log(`Performing health check: ${config.protocol}://${config.hostname}:${config.port}${config.path}`);

const options = {
  hostname: config.hostname,
  port: config.port,
  path: config.path,
  method: 'GET',
  timeout: config.timeout,
  headers: {
    'User-Agent': 'AmeriLend-HealthCheck/1.0'
  }
};

const req = client.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    if (res.statusCode === 200) {
      try {
        const response = JSON.parse(data);
        if (response.status === 'OK' || response.status === 'healthy') {
          console.log('✅ Health check passed');
          console.log(`Response: ${JSON.stringify(response, null, 2)}`);
          process.exit(0);
        } else {
          console.error('❌ Health check failed: Invalid response status');
          console.error(`Response: ${data}`);
          process.exit(1);
        }
      } catch (error) {
        console.error('❌ Health check failed: Invalid JSON response');
        console.error(`Response: ${data}`);
        process.exit(1);
      }
    } else {
      console.error(`❌ Health check failed: HTTP ${res.statusCode}`);
      console.error(`Response: ${data}`);
      process.exit(1);
    }
  });
});

req.on('error', (err) => {
  console.error(`❌ Health check error: ${err.message}`);
  if (err.code === 'ECONNREFUSED') {
    console.error('Connection refused - application may not be running');
  } else if (err.code === 'ENOTFOUND') {
    console.error('Host not found - check hostname configuration');
  } else if (err.code === 'ETIMEDOUT') {
    console.error('Connection timeout - application may be overloaded');
  }
  process.exit(1);
});

req.on('timeout', () => {
  console.error('❌ Health check timeout');
  req.destroy();
  process.exit(1);
});

req.setTimeout(config.timeout);
req.end();