# WhatsApp Cloud API SaaS - Ubuntu VM Deployment Guide

## Overview
This guide will help you deploy your WhatsApp SaaS platform on an Ubuntu-based Google Cloud VM.

## Prerequisites
- Ubuntu 20.04+ server
- Root or sudo access
- Domain name (optional but recommended for SSL)

## Step 1: Server Setup

### Update system packages
```bash
sudo apt update
sudo apt upgrade -y
```

### Install Node.js 20 (Required)
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Install PostgreSQL
```bash
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Install PM2 (Process Manager)
```bash
sudo npm install -g pm2
```

### Install nginx (Web Server)
```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Step 2: Database Setup

### Create database and user
```bash
sudo -u postgres psql
```

In PostgreSQL console:
```sql
CREATE DATABASE whatsapp_saas;
CREATE USER whatsapp_user WITH ENCRYPTED PASSWORD 'your_strong_password_here';
GRANT ALL PRIVILEGES ON DATABASE whatsapp_saas TO whatsapp_user;
ALTER DATABASE whatsapp_saas OWNER TO whatsapp_user;
\q
```

## Step 3: Application Deployment

### Create app directory
```bash
sudo mkdir -p /opt/whatsapp-saas
sudo chown $USER:$USER /opt/whatsapp-saas
cd /opt/whatsapp-saas
```

### Extract application files
```bash
# Upload your zip file to the server, then:
unzip whatsapp-cloud-api-saas.zip
cd whatsapp-cloud-api-saas
```

### Install dependencies
```bash
npm install
```

### Create environment file
```bash
cp .env.example .env
nano .env
```

### Build the application
```bash
npm run build
```

## Step 4: Environment Configuration

Create `.env` file with these variables:

```env
# Database Configuration
DATABASE_URL="postgresql://whatsapp_user:your_strong_password_here@localhost:5432/whatsapp_saas"

# JWT Secret (Generate a strong random string)
JWT_SECRET="your_super_secure_jwt_secret_here"

# Server Configuration
NODE_ENV=production
PORT=5000

# WhatsApp Cloud API (Get from Meta Developers)
WHATSAPP_ACCESS_TOKEN="your_whatsapp_access_token"
WHATSAPP_PHONE_NUMBER_ID="your_phone_number_id"
WHATSAPP_BUSINESS_ACCOUNT_ID="your_business_account_id"

# OpenAI API (Optional - for AI features)
OPENAI_API_KEY="your_openai_api_key"

# App Configuration
APP_URL="https://your-domain.com"
```

## Step 5: Database Migration

```bash
npm run db:push
```

## Step 6: PM2 Process Management

### Create PM2 ecosystem file
```bash
nano ecosystem.config.js
```

Content:
```javascript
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
    time: true
  }]
};
```

### Create logs directory
```bash
mkdir -p logs
```

### Start application with PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Step 7: Nginx Configuration

### Create nginx site configuration
```bash
sudo nano /etc/nginx/sites-available/whatsapp-saas
```

Content:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # Serve static files directly
    location /assets {
        alias /opt/whatsapp-saas/whatsapp-cloud-api-saas/dist/public/assets;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Enable site
```bash
sudo ln -s /etc/nginx/sites-available/whatsapp-saas /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Step 8: SSL Setup (Optional but Recommended)

### Install Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### Get SSL certificate
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

## Step 9: Firewall Configuration

```bash
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

## Step 10: Monitoring and Maintenance

### View application logs
```bash
pm2 logs whatsapp-saas
```

### Monitor application status
```bash
pm2 status
pm2 monit
```

### Restart application
```bash
pm2 restart whatsapp-saas
```

### Update application
```bash
cd /opt/whatsapp-saas/whatsapp-cloud-api-saas
git pull  # if using git
# or upload new files
npm install
npm run build
pm2 restart whatsapp-saas
```

## Security Considerations

1. **Change default passwords**: Ensure all default passwords are changed
2. **Regular updates**: Keep the system and dependencies updated
3. **Backup**: Set up regular database backups
4. **Monitoring**: Monitor logs for suspicious activity
5. **Rate limiting**: Consider implementing rate limiting for API endpoints

## Troubleshooting

### Check application status
```bash
pm2 status
pm2 logs whatsapp-saas --lines 50
```

### Check nginx status
```bash
sudo systemctl status nginx
sudo nginx -t
```

### Check database connection
```bash
sudo -u postgres psql -d whatsapp_saas
```

### Common issues:
1. **Port 5000 already in use**: Change PORT in .env file
2. **Database connection failed**: Check DATABASE_URL and PostgreSQL service
3. **Build fails**: Ensure Node.js 20+ is installed
4. **Permission errors**: Check file ownership and permissions

## Support

For additional support:
1. Check application logs: `pm2 logs whatsapp-saas`
2. Review nginx error logs: `sudo tail -f /var/log/nginx/error.log`
3. Test database connectivity
4. Verify environment variables in `.env` file

---

**Production Checklist:**
- [ ] Server updated and secured
- [ ] Node.js 20+ installed
- [ ] PostgreSQL configured
- [ ] Environment variables set
- [ ] Application built successfully
- [ ] PM2 process running
- [ ] Nginx configured
- [ ] SSL certificate installed (recommended)
- [ ] Firewall configured
- [ ] Domain pointing to server IP
- [ ] WhatsApp API credentials configured
- [ ] Application accessible via domain

Your WhatsApp Cloud API SaaS platform should now be running at https://your-domain.com