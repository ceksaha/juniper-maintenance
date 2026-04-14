#!/bin/bash

# Emergency Rollback Script
# Use this to restore from backup when things go wrong

echo "🚨 EMERGENCY ROLLBACK"
echo "═══════════════════════════════════════════════════"
echo ""

# List available backups
echo "📁 Available backups:"
ls -lh ~ | grep juniper-maintenance-backup
echo ""

# Ask for backup date
echo "Enter backup date to restore (format: YYYYMMDD):"
echo "Or press Enter to use today's backup"
read BACKUP_DATE

if [ -z "$BACKUP_DATE" ]; then
    BACKUP_DATE=$(date +%Y%m%d)
fi

BACKUP_DIR="$HOME/juniper-maintenance-backup-$BACKUP_DATE"

# Check if backup exists
if [ ! -d "$BACKUP_DIR" ]; then
    echo "❌ Backup not found: $BACKUP_DIR"
    echo ""
    echo "Available backups:"
    ls -lh ~ | grep juniper-maintenance-backup
    exit 1
fi

echo ""
echo "⚠️  WARNING: This will:"
echo "   - Stop current application"
echo "   - Delete current juniper-maintenance folder"
echo "   - Restore from: $BACKUP_DIR"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]
then
    echo "❌ Cancelled"
    exit 1
fi

echo ""
echo "🛑 Step 1: Stopping application..."
pm2 stop juniper-app

echo ""
echo "🗑️  Step 2: Removing current installation..."
cd ~
rm -rf juniper-maintenance
echo "   ✅ Removed"

echo ""
echo "📦 Step 3: Restoring from backup..."
cp -r "$BACKUP_DIR" juniper-maintenance
echo "   ✅ Restored from $BACKUP_DIR"

echo ""
echo "🚀 Step 4: Restarting application..."
cd juniper-maintenance
pm2 restart juniper-app

if [ $? -ne 0 ]; then
    echo "⚠️  PM2 restart failed, trying start..."
    pm2 start npm --name "juniper-app" -- start
fi

pm2 save

echo ""
echo "📊 Step 5: Checking status..."
pm2 status

echo ""
echo "📝 Step 6: Recent logs..."
pm2 logs juniper-app --lines 20 --nostream

echo ""
echo "═══════════════════════════════════════════════════"
echo "✅ ROLLBACK COMPLETED!"
echo "═══════════════════════════════════════════════════"
echo ""
echo "📋 Next steps:"
echo "1. Test login in browser"
echo "2. If login works, rollback successful"
echo "3. If login fails, check PM2 logs"
echo ""
