// ecosystem.config.js - PM2 Production Configuration
module.exports = {
  apps: [{
    name: 'amerilend-api',
    script: 'server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000,
      DATABASE_URL: process.env.DATABASE_URL,
      REDIS_URL: process.env.REDIS_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      ENCRYPTION_KEY: process.env.ENCRYPTION_KEY,
      SESSION_SECRET: process.env.SESSION_SECRET,
      PLAID_CLIENT_ID: process.env.PLAID_CLIENT_ID,
      PLAID_SECRET: process.env.PLAID_SECRET,
      EXPERIAN_API_KEY: process.env.EXPERIAN_API_KEY,
      SMTP_HOST: process.env.SMTP_HOST,
      SMTP_USER: process.env.SMTP_USER,
      SMTP_PASS: process.env.SMTP_PASS
    },
    // Logging
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true,
    
    // Memory and Performance
    max_memory_restart: '1G',
    node_args: '--max_old_space_size=1024',
    
    // Process Management
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000,
    
    // Health Monitoring
    min_uptime: 10000,
    max_restarts: 10,
    
    // Auto-restart on file changes (disable in production)
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'client/build'],
    
    // Environment-specific settings
    merge_logs: true,
    autorestart: true
  }],

  deploy: {
    production: {
      user: 'amerilend',
      host: 'your-production-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:your-org/amerilend.git',
      path: '/opt/amerilend',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && npm run build:prod && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
      'ssh_options': 'StrictHostKeyChecking=no'
    }
  }
};