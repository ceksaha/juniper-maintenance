// Script untuk cek log dari device Tanjung Priok
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkLogs() {
  try {
    console.log('\n🔍 Mencari logs untuk SW-KPPBC-TjPriok...\n');
    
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

    console.log('📋 Device Info:');
    console.log(`   ID: ${device.id}`);
    console.log(`   Name: ${device.name}`);
    console.log(`   Type: ${device.connectionType}`);
    console.log(`   Port: ${device.port}\n`);

    // Get latest logs
    const logs = await prisma.log.findMany({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' },
      take: 3
    });

    console.log(`📝 Found ${logs.length} logs:\n`);
    console.log('═'.repeat(80));

    logs.forEach((log, index) => {
      console.log(`\nLog #${index + 1}:`);
      console.log(`   ID: ${log.id}`);
      console.log(`   Command: ${log.command || 'N/A'}`);
      console.log(`   Created: ${log.createdAt}`);
      console.log(`   Content Length: ${log.content.length} characters`);
      console.log(`   First 500 chars:`);
      console.log('   ' + '─'.repeat(76));
      console.log('   ' + log.content.substring(0, 500).replace(/\n/g, '\n   '));
      console.log('   ' + '─'.repeat(76));
    });

    console.log('\n✅ Done!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLogs();
