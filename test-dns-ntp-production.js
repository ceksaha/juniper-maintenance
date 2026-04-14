// Test DNS/NTP parsing di production server
// Run this on production: node test-dns-ntp-production.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Import parser dari production
const { parseSystemInfo } = require('./src/utils/logParsers');

async function testProduction() {
  try {
    console.log('\n🧪 Testing DNS/NTP Parsing in Production...\n');
    console.log('═'.repeat(80));
    
    // Get latest log
    const latestLog = await prisma.log.findFirst({
      where: { 
        device: { 
          name: { contains: 'TjPriok' } 
        } 
      },
      orderBy: { createdAt: 'desc' },
      include: { device: true }
    });

    if (!latestLog) {
      console.log('❌ No log found');
      return;
    }

    console.log(`\n📋 Testing with log from: ${latestLog.device.name}`);
    console.log(`📅 Log date: ${latestLog.createdAt}`);
    console.log(`📏 Log length: ${latestLog.content.length} chars\n`);

    // Parse using production parser
    console.log('🔧 Parsing with parseSystemInfo()...\n');
    const result = parseSystemInfo(latestLog.content);

    console.log('📊 RESULT:');
    console.log('─'.repeat(80));
    console.log(`   hostname: ${result.hostname}`);
    console.log(`   model: ${result.model}`);
    console.log(`   serialNumber: ${result.serialNumber}`);
    console.log(`   version: ${result.version}`);
    console.log(`   ipDns: ${result.ipDns}`);
    console.log(`   vlanIpAddress: ${result.vlanIpAddress}`);
    console.log('─'.repeat(80));

    if (result.ipDns === 'N/A') {
      console.log('\n❌ DNS/NTP still N/A!');
      console.log('\n🔍 Debugging...\n');
      
      // Manual regex test
      const ntpRegex = /set\s+system\s+ntp\s+server\s+(\d+\.\d+\.\d+\.\d+)/gi;
      const ntpMatches = [];
      let match;
      while ((match = ntpRegex.exec(latestLog.content)) !== null) {
        ntpMatches.push(match[1]);
      }
      
      console.log(`Manual NTP regex test: ${ntpMatches.length > 0 ? ntpMatches.join(', ') : 'NONE'}`);
      
      // Check if NTP lines exist
      const ntpLines = latestLog.content.split('\n').filter(l => 
        l.includes('ntp') && l.includes('server')
      );
      console.log(`\nNTP lines found: ${ntpLines.length}`);
      if (ntpLines.length > 0) {
        console.log('Sample:');
        ntpLines.slice(0, 3).forEach(l => console.log(`  ${l.trim()}`));
      }
    } else {
      console.log('\n✅ DNS/NTP parsing SUCCESS!');
    }

    console.log('\n✅ Test completed!\n');

  } catch (error) {
    console.error('❌ Error:', error);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testProduction();
