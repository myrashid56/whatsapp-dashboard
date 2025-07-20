#!/bin/bash

# WhatsApp SaaS - Deployment Verification Script
# Run this after deployment to verify everything is working

set -e

echo "🔍 Verifying WhatsApp SaaS deployment..."

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_check() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

# Check Node.js version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    print_check 0 "Node.js $(node -v) is installed"
else
    print_check 1 "Node.js version too old (need 18+)"
fi

# Check PostgreSQL
echo "Checking PostgreSQL..."
if command -v psql &> /dev/null; then
    print_check 0 "PostgreSQL is installed"
else
    print_check 1 "PostgreSQL not found"
fi

# Check PM2
echo "Checking PM2..."
if command -v pm2 &> /dev/null; then
    print_check 0 "PM2 is installed"
    pm2 status
else
    print_check 1 "PM2 not found"
fi

# Check nginx
echo "Checking nginx..."
if command -v nginx &> /dev/null; then
    print_check 0 "Nginx is installed"
    sudo nginx -t
else
    print_check 1 "Nginx not found"
fi

# Check application files
echo "Checking application files..."
if [ -f "package.json" ]; then
    print_check 0 "package.json exists"
else
    print_check 1 "package.json not found"
fi

if [ -f ".env" ]; then
    print_check 0 ".env file exists"
else
    print_check 1 ".env file not found"
fi

if [ -d "dist" ]; then
    print_check 0 "Build directory exists"
else
    print_check 1 "Application not built (run: npm run build)"
fi

# Check if application is running
echo "Checking application status..."
if pm2 list | grep -q "whatsapp-saas"; then
    print_check 0 "Application is running in PM2"
else
    print_check 1 "Application not running in PM2"
fi

# Test HTTP endpoint
echo "Testing HTTP endpoint..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:5000 | grep -q "200\|302\|404"; then
    print_check 0 "Application responds on port 5000"
else
    print_check 1 "Application not responding on port 5000"
fi

echo ""
echo "🏁 Verification completed!"
echo ""
echo "Next steps if all checks passed:"
echo "1. Configure your domain DNS to point to this server"
echo "2. Set up SSL with: sudo certbot --nginx -d your-domain.com"
echo "3. Test WhatsApp API integration"
echo "4. Access your application at https://your-domain.com"