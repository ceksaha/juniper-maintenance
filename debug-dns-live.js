const { PrismaClient } = require('@prisma/client');

console.log("🔍 DEBUGGING DNS/NTP PARSING (LIVE) - V2");
console.log("════════════════════════════════════");

const prisma = new PrismaClient();

async function main() {
  try {
    // 1. Get the latest log (Using createdAt instead of timestamp)
    console.log("⏳ Fetching latest log...");
    const latestLog = await prisma.log.findFirst({
      orderBy: { createdAt: 'desc' }, // FIXED: timestamp -> createdAt
      include: { device: true }
    });

    if (!latestLog) {
      console.log("❌ No logs found in database!");
      return;
    }

    console.log(`✅ Found log for device: ${latestLog.device.name} (ID: ${latestLog.deviceId})`);
    console.log(`📅 Created At: ${latestLog.createdAt}`);
    console.log(`📄 Log size: ${latestLog.content.length} characters`);

    const logContent = latestLog.content;

    // 2. Search for "name-server" and "ntp" in raw content
    console.log("\n🔎 SEARCHING RAW CONTENT:");
    
    const nameServerIndex = logContent.indexOf("name-server");
    if (nameServerIndex !== -1) {
      console.log(`   ✅ Found 'name-server' at index ${nameServerIndex}`);
      // Show context
      const start = Math.max(0, nameServerIndex - 50);
      const end = Math.min(logContent.length, nameServerIndex + 100);
      console.log(`   📝 Context: "...${logContent.substring(start, end).replace(/\n/g, '\\n')}..."`);
    } else {
      console.log("   ❌ 'name-server' NOT FOUND in log content!");
    }

    const ntpIndex = logContent.indexOf("ntp");
    if (ntpIndex !== -1) {
      console.log(`   ✅ Found 'ntp' at index ${ntpIndex}`);
      // Show context
      const start = Math.max(0, ntpIndex - 50);
      const end = Math.min(logContent.length, ntpIndex + 100);
      console.log(`   📝 Context: "...${logContent.substring(start, end).replace(/\n/g, '\\n')}..."`);
    } else {
      console.log("   ❌ 'ntp' NOT FOUND in log content!");
    }

    // 3. Test Regex
    console.log("\n🧪 TESTING REGEX:");
    
    const dnsRegex = /set\s+system\s+name-server\s+(\d+\.\d+\.\d+\.\d+)/gi;
    let dnsMatch;
    const dnsServers = [];
    while ((dnsMatch = dnsRegex.exec(logContent)) !== null) {
      console.log(`   🎯 Match DNS: ${dnsMatch[1]}`);
      dnsServers.push(dnsMatch[1]);
    }
    if (dnsServers.length === 0) console.log("   ❌ No DNS matches found with regex");

    const ntpRegex = /set\s+system\s+ntp\s+server\s+(\d+\.\d+\.\d+\.\d+)/gi;
    let ntpMatch;
    const ntpServers = [];
    while ((ntpMatch = ntpRegex.exec(logContent)) !== null) {
      console.log(`   🎯 Match NTP: ${ntpMatch[1]}`);
      ntpServers.push(ntpMatch[1]);
    }
    if (ntpServers.length === 0) console.log("   ❌ No NTP matches found with regex");

    // 4. Final Result
    console.log("\n📊 PARSED RESULT:");
    const dnsNtpList = [];
    if (dnsServers.length > 0) dnsNtpList.push(`DNS: ${dnsServers.join(', ')}`);
    if (ntpServers.length > 0) dnsNtpList.push(`NTP: ${ntpServers.join(', ')}`);
    
    const finalResult = dnsNtpList.length > 0 ? dnsNtpList.join(' | ') : 'N/A';
    console.log(`   👉 ipDns: "${finalResult}"`);

  } catch (e) {
    console.error("❌ ERROR:", e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
