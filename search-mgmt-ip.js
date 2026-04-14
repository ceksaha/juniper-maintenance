// Script untuk mencari management IP address
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function searchManagementIP() {
  try {
    const device = await prisma.device.findFirst({
      where: { name: { contains: 'TjPriok' } }
    });

    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n🔍 Searching for Management IP...\n');

    // Search for me0 interface
    const lines = log.content.split('\n');
    
    console.log('Looking for me0 interface:\n');
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('me0') && !lines[i].includes('set ')) {
        console.log(`Line ${i}: ${lines[i]}`);
        // Print next 5 lines for context
        for (let j = 1; j <= 5 && i+j < lines.length; j++) {
          console.log(`Line ${i+j}: ${lines[i+j]}`);
        }
        break;
      }
    }

    console.log('\n\nLooking for "set interfaces" with "inet address":\n');
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('set interfaces') && lines[i].includes('inet address')) {
        console.log(lines[i]);
      }
    }

    console.log('\n\nLooking for "show interfaces terse" section:\n');
    const terseStart = log.content.indexOf('show interfaces terse');
    if (terseStart !== -1) {
      const terseSection = log.content.substring(terseStart, terseStart + 1500);
      console.log(terseSection);
    }

    console.log('\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

searchManagementIP();
