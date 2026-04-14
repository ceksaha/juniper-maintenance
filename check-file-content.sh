#!/bin/bash

echo "🔍 CHECKING LOGPARSERS.TS CONTENT ON SERVER"
echo "════════════════════════════════════════════"

FILE_PATH="/opt/lampp/htdocs/juniper-maintenance/src/utils/logParsers.ts"

if [ -f "$FILE_PATH" ]; then
    echo "✅ File found at: $FILE_PATH"
    echo "📄 Last modified: $(date -r $FILE_PATH)"
    echo ""
    echo "📝 Checking for NTP parsing logic..."
    
    # Check for specific unique code we added
    if grep -q "const ntpRegex = /set\\\s+system\\\s+ntp\\\s+server" "$FILE_PATH"; then
        echo "✅ NTP Regex FOUND!"
    else
        echo "❌ NTP Regex NOT FOUND! (File is OLD)"
    fi

    if grep -q "dnsNtpList.push(\`NTP: \${ntpServers.join(', ')}\`);" "$FILE_PATH"; then
        echo "✅ NTP Display Logic FOUND!"
    else
        echo "❌ NTP Display Logic NOT FOUND! (File is OLD)"
    fi
    
    echo ""
    echo "📄 First 100 lines of file:"
    echo "────────────────────────────────────────"
    head -n 100 "$FILE_PATH"
else
    echo "❌ File NOT FOUND at: $FILE_PATH"
fi
