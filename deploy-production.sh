#!/bin/bash

# ========================================
# Production Deployment Script
# Server: 192.168.7.200
# ========================================

echo "🚀 Starting Production Deployment..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
APP_DIR="$HOME/juniper-maintenance"
BACKUP_DIR="$HOME/backups"
DATE=$(date +%Y%m%d-%H%M%S)

# Step 1: Backup
echo -e "${YELLOW}Step 1: Creating backup...${NC}"
mkdir -p "$BACKUP_DIR"
if [ -d "$APP_DIR" ]; then
    tar -czf "$BACKUP_DIR/juniper-backup-$DATE.tar.gz" -C "$APP_DIR" .
    echo -e "${GREEN}✅ Backup created: $BACKUP_DIR/juniper-backup-$DATE.tar.gz${NC}"
else
    echo -e "${RED}❌ App directory not found: $APP_DIR${NC}"
    exit 1
fi
echo ""

# Step 2: Navigate to app directory
echo -e "${YELLOW}Step 2: Navigating to app directory...${NC}"
cd "$APP_DIR" || exit 1
echo -e "${GREEN}✅ Current directory: $(pwd)${NC}"
echo ""

# Step 3: Install dependencies
echo -e "${YELLOW}Step 3: Installing dependencies...${NC}"
npm install --production
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencies installed${NC}"
else
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi
echo ""

# Step 4: Build production
echo -e "${YELLOW}Step 4: Building production...${NC}"
npm run build
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    echo -e "${YELLOW}Rolling back...${NC}"
    tar -xzf "$BACKUP_DIR/juniper-backup-$DATE.tar.gz" -C "$APP_DIR"
    exit 1
fi
echo ""

# Step 5: Restart application
echo -e "${YELLOW}Step 5: Restarting application...${NC}"

# Check if PM2 is installed
if command -v pm2 &> /dev/null; then
    echo "Using PM2..."
    pm2 restart juniper-app
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Application restarted with PM2${NC}"
        echo ""
        echo "📊 PM2 Status:"
        pm2 status
    else
        echo -e "${RED}❌ Failed to restart with PM2${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  PM2 not found, please restart manually${NC}"
fi
echo ""

# Step 6: Show logs
echo -e "${YELLOW}Step 6: Showing recent logs...${NC}"
if command -v pm2 &> /dev/null; then
    pm2 logs juniper-app --lines 20 --nostream
fi
echo ""

# Success
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "📝 Next steps:"
echo "1. Test the application in browser"
echo "2. Check login (Admin & Engineer)"
echo "3. Test PDF export"
echo "4. Test photo upload"
echo "5. Monitor logs: pm2 logs juniper-app"
echo ""
echo "🔄 Rollback if needed:"
echo "   tar -xzf $BACKUP_DIR/juniper-backup-$DATE.tar.gz -C $APP_DIR"
echo "   pm2 restart juniper-app"
echo ""
