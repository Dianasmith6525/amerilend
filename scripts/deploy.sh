#!/bin/bash
# Production Deployment Script for AmeriLend Platform
# Usage: ./deploy.sh [environment]

set -e

# Configuration
PROJECT_NAME="amerilend"
REPO_URL="https://github.com/your-org/amerilend.git"
DEPLOY_PATH="/opt/amerilend"
BACKUP_PATH="/opt/amerilend/backups"
LOG_FILE="/var/log/amerilend-deploy.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1" | tee -a "$LOG_FILE"
}

info() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')] INFO:${NC} $1" | tee -a "$LOG_FILE"
}

# Check if running as root
check_permissions() {
    if [ "$EUID" -ne 0 ]; then
        error "This script must be run as root (use sudo)"
    fi
}

# Backup current deployment
backup_current() {
    log "Creating backup of current deployment..."
    
    local backup_dir="$BACKUP_PATH/backup-$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$backup_dir"
    
    # Backup application files
    if [ -d "$DEPLOY_PATH" ]; then
        cp -r "$DEPLOY_PATH" "$backup_dir/app"
        log "Application files backed up to $backup_dir/app"
    fi
    
    # Backup database
    if command -v pg_dump &> /dev/null; then
        pg_dump "$DATABASE_URL" > "$backup_dir/database.sql" 2>/dev/null || warn "Database backup failed"
        log "Database backed up to $backup_dir/database.sql"
    fi
    
    # Keep only last 5 backups
    cd "$BACKUP_PATH"
    ls -t | tail -n +6 | xargs -d '\n' rm -rf 2>/dev/null || true
    
    log "Backup completed successfully"
}

# Update system packages
update_system() {
    log "Updating system packages..."
    apt update && apt upgrade -y
    log "System packages updated"
}

# Install dependencies
install_dependencies() {
    log "Installing system dependencies..."
    
    # Install Node.js 18 if not present
    if ! command -v node &> /dev/null || [ "$(node -v | cut -d'v' -f2 | cut -d'.' -f1)" -lt 18 ]; then
        curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
        apt install -y nodejs
        log "Node.js 18 installed"
    fi
    
    # Install Docker if not present
    if ! command -v docker &> /dev/null; then
        curl -fsSL https://get.docker.com -o get-docker.sh
        sh get-docker.sh
        systemctl enable docker
        systemctl start docker
        log "Docker installed and started"
    fi
    
    # Install Docker Compose if not present
    if ! command -v docker-compose &> /dev/null; then
        curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
        chmod +x /usr/local/bin/docker-compose
        log "Docker Compose installed"
    fi
    
    # Install Nginx if not present
    if ! command -v nginx &> /dev/null; then
        apt install -y nginx
        systemctl enable nginx
        log "Nginx installed"
    fi
    
    # Install Certbot for SSL
    if ! command -v certbot &> /dev/null; then
        apt install -y certbot python3-certbot-nginx
        log "Certbot installed"
    fi
    
    # Install PM2 globally
    npm install -g pm2
    log "PM2 installed globally"
}

# Setup application user
setup_user() {
    log "Setting up application user..."
    
    if ! id "amerilend" &>/dev/null; then
        useradd -r -s /bin/bash -d /opt/amerilend amerilend
        log "Created amerilend user"
    fi
    
    # Setup SSH key for deployment user
    mkdir -p /home/amerilend/.ssh
    chown amerilend:amerilend /home/amerilend/.ssh
    chmod 700 /home/amerilend/.ssh
}

# Deploy application
deploy_application() {
    log "Deploying application..."
    
    # Create deployment directory
    mkdir -p "$DEPLOY_PATH"
    cd "$DEPLOY_PATH"
    
    # Clone or update repository
    if [ -d ".git" ]; then
        log "Updating existing repository..."
        git fetch origin
        git reset --hard origin/main
    else
        log "Cloning repository..."
        git clone "$REPO_URL" .
    fi
    
    # Install dependencies
    log "Installing Node.js dependencies..."
    npm ci --only=production
    cd client && npm ci --only=production && cd ..
    
    # Build React application
    log "Building React application..."
    cd client && npm run build && cd ..
    
    # Set ownership
    chown -R amerilend:amerilend "$DEPLOY_PATH"
    
    log "Application deployed successfully"
}

# Setup SSL certificates
setup_ssl() {
    log "Setting up SSL certificates..."
    
    # Check if certificates already exist
    if [ ! -f "/etc/letsencrypt/live/amerilend.com/fullchain.pem" ]; then
        # Stop nginx temporarily
        systemctl stop nginx
        
        # Obtain certificates
        certbot certonly --standalone -d amerilend.com -d www.amerilend.com \
            --non-interactive --agree-tos --email admin@amerilend.com \
            || warn "Failed to obtain SSL certificates"
        
        # Setup auto-renewal
        echo "0 12 * * * /usr/bin/certbot renew --quiet" | crontab -
        
        log "SSL certificates configured"
    else
        log "SSL certificates already exist"
    fi
}

# Configure Nginx
configure_nginx() {
    log "Configuring Nginx..."
    
    # Copy Nginx configuration
    cp nginx/nginx.conf /etc/nginx/nginx.conf
    cp nginx/sites-available/amerilend.conf /etc/nginx/sites-available/
    
    # Enable site
    ln -sf /etc/nginx/sites-available/amerilend.conf /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    
    # Test configuration
    nginx -t || error "Nginx configuration test failed"
    
    # Reload Nginx
    systemctl reload nginx
    log "Nginx configured and reloaded"
}

# Setup environment variables
setup_environment() {
    log "Setting up environment variables..."
    
    if [ ! -f "$DEPLOY_PATH/.env.production" ]; then
        log "Creating environment file from template..."
        cp .env.production.template .env.production
        
        # Generate secure secrets
        JWT_SECRET=$(openssl rand -base64 64)
        ENCRYPTION_KEY=$(openssl rand -base64 32)
        SESSION_SECRET=$(openssl rand -base64 32)
        DB_PASSWORD=$(openssl rand -base64 24)
        REDIS_PASSWORD=$(openssl rand -base64 24)
        
        # Update environment file
        sed -i "s/YOUR_JWT_SECRET_64_CHARS_MINIMUM/$JWT_SECRET/g" .env.production
        sed -i "s/YOUR_ENCRYPTION_KEY_32_CHARS/$ENCRYPTION_KEY/g" .env.production
        sed -i "s/YOUR_SESSION_SECRET_32_CHARS/$SESSION_SECRET/g" .env.production
        sed -i "s/YOUR_DB_PASSWORD/$DB_PASSWORD/g" .env.production
        sed -i "s/YOUR_REDIS_PASSWORD/$REDIS_PASSWORD/g" .env.production
        
        # Set secure permissions
        chmod 600 .env.production
        chown amerilend:amerilend .env.production
        
        warn "Environment file created with generated secrets. Please update external API keys manually."
    else
        log "Environment file already exists"
    fi
}

# Setup database
setup_database() {
    log "Setting up database..."
    
    # Start database container
    docker-compose -f docker-compose.prod.yml up -d db
    
    # Wait for database to be ready
    sleep 30
    
    # Run migrations
    npm run db:migrate || warn "Database migration failed"
    
    log "Database setup completed"
}

# Start services
start_services() {
    log "Starting services..."
    
    # Start all containers
    docker-compose -f docker-compose.prod.yml up -d
    
    # Wait for services to start
    sleep 30
    
    # Health check
    for i in {1..10}; do
        if curl -f http://localhost:5000/api/health >/dev/null 2>&1; then
            log "Application health check passed"
            break
        fi
        
        if [ $i -eq 10 ]; then
            error "Application failed to start properly"
        fi
        
        sleep 10
    done
    
    log "All services started successfully"
}

# Setup monitoring
setup_monitoring() {
    log "Setting up monitoring..."
    
    # Create log directories
    mkdir -p /var/log/amerilend
    chown amerilend:amerilend /var/log/amerilend
    
    # Setup log rotation
    cat > /etc/logrotate.d/amerilend << EOF
/var/log/amerilend/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 amerilend amerilend
    postrotate
        docker-compose -f /opt/amerilend/docker-compose.prod.yml restart app
    endscript
}
EOF
    
    log "Monitoring setup completed"
}

# Main deployment function
main() {
    log "Starting AmeriLend production deployment..."
    
    check_permissions
    backup_current
    update_system
    install_dependencies
    setup_user
    deploy_application
    setup_environment
    setup_ssl
    configure_nginx
    setup_database
    start_services
    setup_monitoring
    
    log "🎉 Deployment completed successfully!"
    log "🌐 Application is available at: https://amerilend.com"
    
    info "Post-deployment tasks:"
    info "1. Update external API keys in .env.production"
    info "2. Configure DNS records to point to this server"
    info "3. Setup monitoring dashboards"
    info "4. Verify all functionality"
}

# Run main function
main "$@"