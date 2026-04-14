#!/bin/bash

# Check .env file for required variables

echo "🔍 Checking .env file..."
echo "═══════════════════════════════════════════════════"
echo ""

cd ~/juniper-maintenance

if [ ! -f .env ]; then
    echo "❌ .env file NOT FOUND!"
    echo ""
    echo "Creating .env file with default values..."
    echo ""
    
    # Get database info from existing connection (if any)
    echo "Please provide the following information:"
    echo ""
    read -p "Database host (default: localhost): " DB_HOST
    DB_HOST=${DB_HOST:-localhost}
    
    read -p "Database port (default: 3306): " DB_PORT
    DB_PORT=${DB_PORT:-3306}
    
    read -p "Database name: " DB_NAME
    read -p "Database user: " DB_USER
    read -sp "Database password: " DB_PASS
    echo ""
    
    # Generate random JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    
    # Create .env file
    cat > .env << EOF
DATABASE_URL="mysql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}"
JWT_SECRET="${JWT_SECRET}"
EOF
    
    echo ""
    echo "✅ .env file created!"
    
else
    echo "✅ .env file exists"
    echo ""
    echo "Checking required variables..."
    echo ""
    
    # Check DATABASE_URL
    if grep -q "DATABASE_URL" .env; then
        echo "✅ DATABASE_URL found"
    else
        echo "❌ DATABASE_URL NOT FOUND!"
    fi
    
    # Check JWT_SECRET
    if grep -q "JWT_SECRET" .env; then
        echo "✅ JWT_SECRET found"
        # Show JWT_SECRET value (masked)
        JWT_VAL=$(grep "JWT_SECRET" .env | cut -d'=' -f2 | tr -d '"')
        if [ -z "$JWT_VAL" ]; then
            echo "   ⚠️  WARNING: JWT_SECRET is empty!"
            echo "   Generating new JWT_SECRET..."
            NEW_JWT=$(openssl rand -base64 32)
            sed -i "s/JWT_SECRET=.*/JWT_SECRET=\"${NEW_JWT}\"/" .env
            echo "   ✅ New JWT_SECRET generated"
        else
            echo "   Value: ${JWT_VAL:0:10}... (masked)"
        fi
    else
        echo "❌ JWT_SECRET NOT FOUND!"
        echo "   Adding JWT_SECRET..."
        JWT_SECRET=$(openssl rand -base64 32)
        echo "JWT_SECRET=\"${JWT_SECRET}\"" >> .env
        echo "   ✅ JWT_SECRET added"
    fi
fi

echo ""
echo "📄 Current .env content (DATABASE_URL and JWT_SECRET):"
echo "─────────────────────────────────────────────────"
grep "DATABASE_URL\|JWT_SECRET" .env | sed 's/\(JWT_SECRET=\).*/\1***MASKED***/; s/\(mysql:\/\/[^:]*:\)[^@]*/\1***MASKED***/'
echo "─────────────────────────────────────────────────"

echo ""
echo "✅ Check completed!"
echo ""
echo "If changes were made, restart the application:"
echo "  pm2 restart juniper-app"
