#!/bin/bash

# Script untuk cek apakah logParsers.ts sudah ter-update di production

echo "🔍 Checking logParsers.ts in production server..."
echo "═══════════════════════════════════════════════════"
echo ""

# Check if file exists
echo "📁 File path: ~/juniper-maintenance/src/utils/logParsers.ts"
echo ""

# Show last modified date
echo "📅 Last modified:"
ls -lh ~/juniper-maintenance/src/utils/logParsers.ts
echo ""

# Check if DNS/NTP parsing code exists
echo "🔍 Checking for DNS/NTP parsing code..."
echo ""

if grep -q "ipDns" ~/juniper-maintenance/src/utils/logParsers.ts; then
    echo "✅ Found 'ipDns' in file"
else
    echo "❌ 'ipDns' NOT FOUND in file"
fi

if grep -q "dnsServers" ~/juniper-maintenance/src/utils/logParsers.ts; then
    echo "✅ Found 'dnsServers' in file"
else
    echo "❌ 'dnsServers' NOT FOUND in file"
fi

if grep -q "ntpServers" ~/juniper-maintenance/src/utils/logParsers.ts; then
    echo "✅ Found 'ntpServers' in file"
else
    echo "❌ 'ntpServers' NOT FOUND in file"
fi

echo ""
echo "📄 Showing DNS/NTP parsing section:"
echo "───────────────────────────────────────────────────"
grep -A 30 "Parse DNS and NTP" ~/juniper-maintenance/src/utils/logParsers.ts || echo "❌ Section not found"
echo "───────────────────────────────────────────────────"
echo ""

echo "✅ Check completed!"
