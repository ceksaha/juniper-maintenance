// Script untuk test parsing DNS/NTP dan IP Address
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Import parser functions (simplified for testing)
function parseSystemInfo(logContent) {
  const info = {
    hostname: 'N/A',
    model: 'N/A',
    serialNumber: 'N/A',
    version: 'N/A',
    uptime: 'N/A',
    ipDns: 'N/A',
    vlanIpAddress: 'N/A'
  };

  // Parse DNS and NTP servers from 'show configuration | display set'
  const dnsServers = [];
  const ntpServers = [];
  
  const dnsRegex = /set\s+system\s+name-server\s+(\d+\.\d+\.\d+\.\d+)/gi;
  let dnsMatch;
  while ((dnsMatch = dnsRegex.exec(logContent)) !== null) {
    dnsServers.push(dnsMatch[1]);
  }
  
  const ntpRegex = /set\s+system\s+ntp\s+server\s+(\d+\.\d+\.\d+\.\d+)/gi;
  let ntpMatch;
  while ((ntpMatch = ntpRegex.exec(logContent)) !== null) {
    ntpServers.push(ntpMatch[1]);
  }
  
  // Combine DNS and NTP into a single field
  const dnsNtpList = [];
  if (dnsServers.length > 0) {
    dnsNtpList.push(`DNS: ${dnsServers.join(', ')}`);
  }
  if (ntpServers.length > 0) {
    dnsNtpList.push(`NTP: ${ntpServers.join(', ')}`);
  }
  
  info.ipDns = dnsNtpList.length > 0 ? dnsNtpList.join(' | ') : 'N/A';

  // Parse VLAN/IRB IP Address
  const vlanIpMatch = logContent.match(/vlan\.(\d+)\s+\w+\s+\w+\s+inet\s+(\d+\.\d+\.\d+\.\d+)\/\d+/i) ||
                      logContent.match(/set\s+interfaces\s+vlan\s+unit\s+\d+\s+family\s+inet\s+address\s+(\d+\.\d+\.\d+\.\d+)\/\d+/i) ||
                      logContent.match(/set\s+interfaces\s+irb\s+unit\s+\d+\s+family\s+inet\s+address\s+(\d+\.\d+\.\d+\.\d+)\/\d+/i);
  
  if (vlanIpMatch) {
    info.vlanIpAddress = vlanIpMatch[2] || vlanIpMatch[1];
  }

  return info;
}

async function testParsing() {
  try {
    console.log('\n🔍 Testing DNS/NTP and IP Address Parsing...\n');
    console.log('═'.repeat(80));
    
    // Get latest log from production
    const latestLog = await prisma.log.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { device: true }
    });

    if (!latestLog) {
      console.log('❌ No logs found in database');
      return;
    }

    console.log('\n📋 Testing with log from:');
    console.log(`   Device: ${latestLog.device.name}`);
    console.log(`   Location: ${latestLog.device.location}`);
    console.log(`   Created: ${latestLog.createdAt}`);
    console.log(`   Content Length: ${latestLog.content.length} characters\n`);

    // Test parsing
    const parsed = parseSystemInfo(latestLog.content);

    console.log('📊 Parsing Results:');
    console.log('─'.repeat(80));
    console.log(`   IP DNS/NTP: ${parsed.ipDns}`);
    console.log(`   VLAN IP Address: ${parsed.vlanIpAddress}`);
    console.log('─'.repeat(80));

    // Show relevant sections from log
    console.log('\n🔍 Searching for DNS/NTP configuration...\n');
    
    const dnsLines = latestLog.content.split('\n').filter(line => 
      line.includes('name-server') || line.includes('ntp server')
    );
    
    if (dnsLines.length > 0) {
      console.log('✅ Found DNS/NTP lines:');
      dnsLines.forEach(line => console.log(`   ${line.trim()}`));
    } else {
      console.log('❌ No DNS/NTP configuration found in log');
      console.log('   Looking for patterns like:');
      console.log('   - set system name-server 8.8.8.8');
      console.log('   - set system ntp server 192.168.1.1');
    }

    console.log('\n🔍 Searching for VLAN/IRB IP configuration...\n');
    
    const vlanLines = latestLog.content.split('\n').filter(line => 
      line.match(/vlan\.\d+.*inet/) || 
      line.includes('interfaces vlan') && line.includes('address') ||
      line.includes('interfaces irb') && line.includes('address')
    );
    
    if (vlanLines.length > 0) {
      console.log('✅ Found VLAN/IRB lines:');
      vlanLines.slice(0, 10).forEach(line => console.log(`   ${line.trim()}`));
    } else {
      console.log('❌ No VLAN/IRB IP configuration found in log');
      console.log('   Looking for patterns like:');
      console.log('   - vlan.0 up up inet 192.168.1.1/24');
      console.log('   - set interfaces vlan unit 0 family inet address 192.168.1.1/24');
      console.log('   - set interfaces irb unit 245 family inet address 10.241.245.224/24');
    }

    // Check if required commands are in the log
    console.log('\n🔍 Checking if required commands were executed...\n');
    
    const hasShowConfig = latestLog.content.includes('show configuration | display set');
    const hasShowInterfacesVlan = latestLog.content.includes('show interfaces vlan');
    
    console.log(`   show configuration | display set: ${hasShowConfig ? '✅ YES' : '❌ NO'}`);
    console.log(`   show interfaces vlan: ${hasShowInterfacesVlan ? '✅ YES' : '❌ NO'}`);

    if (!hasShowConfig) {
      console.log('\n⚠️  WARNING: "show configuration | display set" not found!');
      console.log('   This command is required to parse DNS/NTP servers.');
      console.log('   Make sure SSH script includes this command.');
    }

    if (!hasShowInterfacesVlan) {
      console.log('\n⚠️  WARNING: "show interfaces vlan" not found!');
      console.log('   This command is required to parse VLAN IP addresses.');
      console.log('   Make sure SSH script includes this command.');
    }

    // Show first 2000 characters of log for manual inspection
    console.log('\n📄 Log Preview (first 2000 chars):');
    console.log('═'.repeat(80));
    console.log(latestLog.content.substring(0, 2000));
    console.log('═'.repeat(80));

    console.log('\n✅ Test completed!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testParsing();
