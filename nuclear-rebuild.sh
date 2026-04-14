#!/bin/bash

# NUCLEAR OPTION: Clean Everything & Fresh Build
# Use this when normal rebuild doesn't work

echo "🚨 NUCLEAR OPTION: Complete Clean & Rebuild"
echo "═══════════════════════════════════════════════════"
echo ""
echo "⚠️  WARNING: This will:"
echo "   - Stop the application"
echo "   - Delete all compiled code"
echo "   - Delete all node_modules"
echo "   - Fresh install all dependencies"
echo "   - Fresh build"
echo "   - Restart application"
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
echo "🗑️  Step 2: Cleaning compiled code..."
rm -rf .next
echo "   ✅ Deleted .next/"

echo ""
echo "🗑️  Step 3: Cleaning node_modules..."
rm -rf node_modules
echo "   ✅ Deleted node_modules/"

echo ""
echo "🗑️  Step 4: Cleaning package-lock..."
rm -f package-lock.json
echo "   ✅ Deleted package-lock.json"

echo ""
echo "📦 Step 5: Fresh npm install..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ npm install failed!"
    exit 1
fi
echo "   ✅ npm install completed"

echo ""
echo "🔨 Step 6: Fresh build..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi
echo "   ✅ Build completed"

echo ""
echo "🚀 Step 7: Restarting application..."
pm2 restart juniper-app

if [ $? -ne 0 ]; then
    echo "⚠️  PM2 restart failed, trying start..."
    pm2 start npm --name "juniper-app" -- start
fi

pm2 save

echo ""
echo "📊 Step 8: Checking status..."
pm2 status

echo ""
echo "📝 Step 9: Recent logs..."
pm2 logs juniper-app --lines 20 --nostream

echo ""
echo "═══════════════════════════════════════════════════"
echo "✅ NUCLEAR REBUILD COMPLETED!"
echo "═══════════════════════════════════════════════════"
echo ""
echo "📋 Next steps:"
echo "1. Clear browser cache (Ctrl+Shift+Delete)"
echo "2. Hard refresh (Ctrl+F5)"
echo "3. Generate NEW report"
echo "4. Check if DNS/NTP appears"
echo ""
