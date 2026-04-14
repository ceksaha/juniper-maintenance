// Test parsing dengan data real dari database
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Import parser function (simplified version for testing)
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

  // Parse DNS and NTP servers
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
    const device = await prisma.device.findFirst({
      where: { name: { contains: 'TjPriok' } }
    });

    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n🧪 Testing Parser...\n');
    console.log('═'.repeat(80));

    const result = parseSystemInfo(log.content);

    console.log('\n📊 Parsing Results:\n');
    console.log(`   IP DNS/NTP: ${result.ipDns}`);
    console.log(`   VLAN IP Address: ${result.vlanIpAddress}`);

    console.log('\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testParsing();
