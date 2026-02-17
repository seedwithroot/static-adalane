#!/bin/bash

# Server-side deployment script for Adalane
# Run this on your Digital Ocean droplet to deploy latest changes from GitHub

set -e  # Exit on any error

echo "🚀 Deploying Adalane from GitHub..."

# Configuration
REPO_URL="https://github.com/YOUR_USERNAME/adalane.com.git"  # Update this!
PROJECT_DIR="/root/adalane.com"
WEBROOT="/var/www/adalane"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Clone or pull latest code
if [ ! -d "$PROJECT_DIR" ]; then
    echo -e "${BLUE}📦 Cloning repository...${NC}"
    git clone "$REPO_URL" "$PROJECT_DIR"
    cd "$PROJECT_DIR"
else
    echo -e "${BLUE}📥 Pulling latest changes...${NC}"
    cd "$PROJECT_DIR"
    git pull origin master
fi

# Build the site using Docker
echo -e "${BLUE}🔨 Building site...${NC}"
npm run build adalane

# Generate markdown versions
echo -e "${BLUE}📝 Generating markdown files...${NC}"
npm run markdown adalane

# Sync to webroot
echo -e "${BLUE}📤 Deploying to webroot...${NC}"
rsync -av --delete sites/adalane/dist/ "$WEBROOT/"

# Set permissions
echo -e "${BLUE}🔒 Setting permissions...${NC}"
chown -R www-data:www-data "$WEBROOT"
chmod -R 755 "$WEBROOT"

# Test nginx configuration
echo -e "${BLUE}🧪 Testing nginx configuration...${NC}"
nginx -t

# Reload nginx
echo -e "${BLUE}🔄 Reloading nginx...${NC}"
systemctl reload nginx

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "🌐 Site is live at:"
echo "   https://www.adalane.com"
echo "   https://adalane.com"
