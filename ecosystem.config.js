module.exports = {
  apps: [{
    name: 'whatsapp-saas',
    script: 'dist/index.js',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    // Restart policy
    max_restarts: 10,
    min_uptime: '10s',
    // Health check
    listen_timeout: 3000,
    kill_timeout: 5000,
    // Environment
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    }
  }]
};