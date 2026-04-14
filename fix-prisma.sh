#!/bin/bash

echo "🔧 FIXING PRISMA CLIENT..."
echo "═══════════════════════════════════════════════════"

# 1. Stop App
echo "🛑 Stopping application..."
pm2 stop juniper-app

# 2. Clean Prisma Cache
echo "🧹 Cleaning old Prisma files..."
rm -rf node_modules/.prisma
rm -rf node_modules/@prisma/client

# 3. Reinstall Client
echo "📦 Reinstalling Prisma Client..."
npm install @prisma/client

# 4. Generate Fresh Client
echo "⚙️ Generating Prisma Client..."
npx prisma generate

# 5. Verify Generation
echo "🔍 Verifying generation..."
if [ -d "node_modules/.prisma/client" ]; then
    echo "✅ Prisma Client generated successfully!"
else
    echo "❌ Generation FAILED!"
    exit 1
fi

# 6. Fix Permissions (just in case)
echo "🔒 Fixing permissions..."
chown -R $(whoami) node_modules/.prisma
chown -R $(whoami) node_modules/@prisma/client

# 7. Restart App
echo "🚀 Restarting application..."
pm2 restart juniper-app

# 8. Check Logs
echo "📊 Checking logs for errors..."
sleep 2
pm2 logs juniper-app --lines 20 --nostream

echo ""
echo "✅ FIX COMPLETED!"
echo "👉 Silakan coba LOGIN sekarang."
