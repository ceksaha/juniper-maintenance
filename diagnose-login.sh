#!/bin/bash

# Quick diagnostic script for login issue

echo "🔍 Diagnosing Login Issue..."
echo "═══════════════════════════════════════════════════"
echo ""

echo "📊 Step 1: Check PM2 Status"
echo "─────────────────────────────────────────────────"
pm2 status
echo ""

echo "📝 Step 2: Check Recent PM2 Logs (Last 50 lines)"
echo "─────────────────────────────────────────────────"
pm2 logs juniper-app --lines 50 --nostream
echo ""

echo "🔍 Step 3: Check if .env file exists"
echo "─────────────────────────────────────────────────"
if [ -f ~/juniper-maintenance/.env ]; then
    echo "✅ .env file exists"
    echo "Checking JWT_SECRET..."
    if grep -q "JWT_SECRET" ~/juniper-maintenance/.env; then
        echo "✅ JWT_SECRET found in .env"
    else
        echo "❌ JWT_SECRET NOT FOUND in .env!"
    fi
else
    echo "❌ .env file NOT FOUND!"
fi
echo ""

echo "🔍 Step 4: Check if database is accessible"
echo "─────────────────────────────────────────────────"
cd ~/juniper-maintenance
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.user.count().then(count => { console.log('✅ Database accessible, user count:', count); prisma.\$disconnect(); }).catch(err => { console.log('❌ Database error:', err.message); });"
echo ""

echo "🔍 Step 5: Check if login API exists"
echo "─────────────────────────────────────────────────"
if [ -f ~/juniper-maintenance/src/pages/api/auth/login.ts ]; then
    echo "✅ Login API file exists"
else
    echo "❌ Login API file NOT FOUND!"
fi
echo ""

echo "🔍 Step 6: Check Node.js process"
echo "─────────────────────────────────────────────────"
ps aux | grep node | grep -v grep
echo ""

echo "✅ Diagnostic completed!"
echo ""
echo "📋 Next steps:"
echo "1. Check the logs above for errors"
echo "2. If JWT_SECRET missing, add it to .env"
echo "3. If database error, check DATABASE_URL in .env"
echo "4. If PM2 shows error, try: pm2 restart juniper-app"
