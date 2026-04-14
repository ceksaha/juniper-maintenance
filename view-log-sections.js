// Script untuk melihat detail output show configuration dan show interfaces vlan
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function viewLogSections() {
  try {
    const device = await prisma.device.findFirst({
      where: { name: { contains: 'TjPriok' } }
    });

    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n📋 SHOW CONFIGURATION OUTPUT:\n');
    console.log('═'.repeat(80));
    
    // Extract show configuration section
    const configStart = log.content.indexOf('show configuration');
    const configEnd = log.content.indexOf('show chassis alarms', configStart);
    
    if (configStart !== -1 && configEnd !== -1) {
      const configSection = log.content.substring(configStart, configEnd);
      console.log(configSection.substring(0, 2000)); // First 2000 chars
    } else {
      console.log('❌ Section not found');
    }

    console.log('\n\n📋 SHOW INTERFACES VLAN OUTPUT:\n');
    console.log('═'.repeat(80));
    
    // Extract show interfaces vlan section
    const vlanStart = log.content.indexOf('show interfaces vlan');
    const vlanEnd = log.content.indexOf('show chassis alarms', vlanStart);
    
    if (vlanStart !== -1 && vlanEnd !== -1) {
      const vlanSection = log.content.substring(vlanStart, vlanEnd);
      console.log(vlanSection);
    } else {
      console.log('❌ Section not found');
    }

    console.log('\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

viewLogSections();
