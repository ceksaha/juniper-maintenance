// Script untuk cek apakah log mengandung command yang diperlukan
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkLogContent() {
  try {
    console.log('\n🔍 Checking latest log content...\n');
    
    // Find device
    const device = await prisma.device.findFirst({
      where: {
        name: { contains: 'TjPriok' }
      }
    });

    if (!device) {
      console.log('❌ Device tidak ditemukan');
      return;
    }

    // Get latest log
    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    if (!log) {
      console.log('❌ Log tidak ditemukan');
      return;
    }

    console.log(`📋 Latest Log Info:`);
    console.log(`   ID: ${log.id}`);
    console.log(`   Created: ${log.createdAt}`);
    console.log(`   Content Length: ${log.content.length} characters\n`);

    // Check for required commands
    const hasShowConfig = log.content.includes('show configuration');
    const hasShowVlan = log.content.includes('show interfaces vlan');
    const hasNameServer = log.content.includes('name-server');
    const hasNtpServer = log.content.includes('ntp server');
    const hasVlanInterface = log.content.includes('vlan.0') || log.content.includes('vlan.1');

    console.log('✅ Command Check:');
    console.log(`   show configuration: ${hasShowConfig ? '✓ FOUND' : '✗ NOT FOUND'}`);
    console.log(`   show interfaces vlan: ${hasShowVlan ? '✓ FOUND' : '✗ NOT FOUND'}`);
    console.log(`\n✅ Data Check:`);
    console.log(`   name-server config: ${hasNameServer ? '✓ FOUND' : '✗ NOT FOUND'}`);
    console.log(`   ntp server config: ${hasNtpServer ? '✓ FOUND' : '✗ NOT FOUND'}`);
    console.log(`   vlan interface: ${hasVlanInterface ? '✓ FOUND' : '✗ NOT FOUND'}`);

    // Extract sample data if found
    if (hasNameServer) {
      const dnsMatch = log.content.match(/set system name-server ([\d.]+)/);
      if (dnsMatch) {
        console.log(`\n   Sample DNS: ${dnsMatch[1]}`);
      }
    }

    if (hasNtpServer) {
      const ntpMatch = log.content.match(/set system ntp server ([\d.]+)/);
      if (ntpMatch) {
        console.log(`   Sample NTP: ${ntpMatch[1]}`);
      }
    }

    if (hasVlanInterface) {
      const vlanMatch = log.content.match(/vlan\.\d+\s+\w+\s+\w+\s+inet\s+([\d.]+)/);
      if (vlanMatch) {
        console.log(`   Sample VLAN IP: ${vlanMatch[1]}`);
      }
    }

    console.log('\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLogContent();
