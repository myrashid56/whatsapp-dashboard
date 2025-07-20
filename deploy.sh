#!/bin/bash

# WhatsApp Cloud API SaaS - Ubuntu Deployment Script
# Run this script on your Ubuntu VM as a regular user (with sudo access)

set -e  # Exit on any error

echo "🚀 Starting WhatsApp SaaS deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    print_error "Please run this script as a regular user with sudo access, not as root"
    exit 1
fi

# Update system
print_status "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
print_status "Installing Node.js 20..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_warning "Node.js version is too old. Installing Node.js 20..."
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt-get install -y nodejs
    else
        print_status "Node.js $(node -v) is already installed"
    fi
fi

# Install PostgreSQL
print_status "Installing PostgreSQL..."
if ! command -v psql &> /dev/null; then
    sudo apt install postgresql postgresql-contrib -y
    sudo systemctl start postgresql
    sudo systemctl enable postgresql
else
    print_status "PostgreSQL is already installed"
fi

# Install PM2
print_status "Installing PM2..."
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
else
    print_status "PM2 is already installed"
fi

# Install nginx
print_status "Installing nginx..."
if ! command -v nginx &> /dev/null; then
    sudo apt install nginx -y
    sudo systemctl start nginx
    sudo systemctl enable nginx
else
    print_status "Nginx is already installed"
fi

# Create app directory
APP_DIR="/opt/whatsapp-saas"
print_status "Creating application directory at $APP_DIR..."
sudo mkdir -p $APP_DIR
sudo chown $USER:$USER $APP_DIR

# Database setup
print_status "Setting up database..."
DB_NAME="whatsapp_saas"
DB_USER="whatsapp_user"
DB_PASS=$(openssl rand -base64 32)

# Create database and user
sudo -u postgres psql -c "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME';" | grep -q 1 || {
    sudo -u postgres createdb $DB_NAME
    sudo -u postgres psql -c "CREATE USER $DB_USER WITH ENCRYPTED PASSWORD '$DB_PASS';"
    sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"
    sudo -u postgres psql -c "ALTER DATABASE $DB_NAME OWNER TO $DB_USER;"
    print_status "Database created with user: $DB_USER"
    echo "Database password: $DB_PASS" > $APP_DIR/db_credentials.txt
    chmod 600 $APP_DIR/db_credentials.txt
}

# Configure firewall
print_status "Configuring firewall..."
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
echo "y" | sudo ufw enable

print_status "✅ Base system setup completed!"
print_warning "Next steps:"
echo "1. Upload your application files to $APP_DIR"
echo "2. Navigate to the app directory and run: npm install && npm run build"
echo "3. Configure your .env file with the database credentials in db_credentials.txt"
echo "4. Run: npm run db:push"
echo "5. Start with PM2: pm2 start ecosystem.config.js"
echo ""
echo "Database credentials saved in: $APP_DIR/db_credentials.txt"
echo "DATABASE_URL: postgresql://$DB_USER:$DB_PASS@localhost:5432/$DB_NAME"