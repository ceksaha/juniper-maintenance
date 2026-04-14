#!/bin/bash

# Script untuk cek compiled JavaScript di production

echo "🔍 Checking compiled JavaScript in .next folder..."
echo "═══════════════════════════════════════════════════"
echo ""

# Find compiled logParsers in .next
echo "📁 Searching for compiled logParsers.js..."
find ~/juniper-maintenance/.next -name "*logParsers*" -type f 2>/dev/null

echo ""
echo "🔍 Checking if ipDns exists in compiled files..."
echo ""

# Search for ipDns in all compiled JS files
grep -r "ipDns" ~/juniper-maintenance/.next/server 2>/dev/null | head -5

echo ""
echo "🔍 Checking if dnsServers exists in compiled files..."
echo ""

grep -r "dnsServers" ~/juniper-maintenance/.next/server 2>/dev/null | head -5

echo ""
echo "🔍 Checking if ntpServers exists in compiled files..."
echo ""

grep -r "ntpServers" ~/juniper-maintenance/.next/server 2>/dev/null | head -5

echo ""
echo "✅ Check completed!"
echo ""
echo "If you see results above, the code is compiled correctly."
echo "If you see nothing, there might be a build issue."
