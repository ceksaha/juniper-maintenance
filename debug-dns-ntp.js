// Script untuk debug DNS/NTP parsing
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugDnsNtp() {
  try {
    console.log('\n🔍 Debugging DNS/NTP Parsing...\n');
    console.log('═'.repeat(80));
    
    // Get device Tanjung Priok
    const device = await prisma.device.findFirst({
      where: { name: { contains: 'TjPriok' } }
    });

    if (!device) {
      console.log('❌ Device tidak ditemukan');
      return;
    }

    // Get latest log
    const latestLog = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    if (!latestLog) {
      console.log('❌ Log tidak ditemukan');
      return;
    }

    console.log(`\n📋 Device: ${device.name}`);
    console.log(`📅 Log Date: ${latestLog.createdAt}`);
    console.log(`📏 Log Length: ${latestLog.content.length} chars\n`);

    // Search for DNS configuration
    console.log('🔍 Searching for DNS configuration...\n');
    const dnsLines = latestLog.content.split('\n').filter(line => 
      line.includes('name-server')
    );

    if (dnsLines.length > 0) {
      console.log('✅ Found DNS lines:');
      dnsLines.forEach(line => console.log(`   ${line.trim()}`));
    } else {
      console.log('❌ No DNS configuration found');
    }

    // Search for NTP configuration
    console.log('\n🔍 Searching for NTP configuration...\n');
    const ntpLines = latestLog.content.split('\n').filter(line => 
      line.includes('ntp') && line.includes('server')
    );

    if (ntpLines.length > 0) {
      console.log('✅ Found NTP lines:');
      ntpLines.forEach(line => console.log(`   ${line.trim()}`));
    } else {
      console.log('❌ No NTP configuration found');
    }

    // Test parsing with actual regex
    console.log('\n🧪 Testing DNS Regex...\n');
    const dnsRegex = /set\s+system\s+name-server\s+(\d+\.\d+\.\d+\.\d+)/gi;
    const dnsMatches = [];
    let match;
    while ((match = dnsRegex.exec(latestLog.content)) !== null) {
      dnsMatches.push(match[1]);
    }
    console.log(`DNS Matches: ${dnsMatches.length > 0 ? dnsMatches.join(', ') : 'NONE'}`);

    console.log('\n🧪 Testing NTP Regex...\n');
    const ntpRegex = /set\s+system\s+ntp\s+server\s+(\d+\.\d+\.\d+\.\d+)/gi;
    const ntpMatches = [];
    while ((match = ntpRegex.exec(latestLog.content)) !== null) {
      ntpMatches.push(match[1]);
    }
    console.log(`NTP Matches: ${ntpMatches.length > 0 ? ntpMatches.join(', ') : 'NONE'}`);

    // Build expected result
    console.log('\n📊 Expected Result:\n');
    const dnsNtpList = [];
    if (dnsMatches.length > 0) {
      dnsNtpList.push(`DNS: ${dnsMatches.join(', ')}`);
    }
    if (ntpMatches.length > 0) {
      dnsNtpList.push(`NTP: ${ntpMatches.join(', ')}`);
    }
    const result = dnsNtpList.length > 0 ? dnsNtpList.join(' | ') : 'N/A';
    console.log(`   ipDns: ${result}`);

    // Show relevant section of log
    console.log('\n📄 Show Configuration Section (first 3000 chars):\n');
    const configStart = latestLog.content.indexOf('show configuration');
    if (configStart !== -1) {
      console.log(latestLog.content.substring(configStart, configStart + 3000));
    } else {
      console.log('❌ "show configuration" command not found in log');
    }

    console.log('\n✅ Debug completed!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugDnsNtp();
