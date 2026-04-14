// Script untuk mencari semua kemunculan "vlan" dalam log
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function searchVlan() {
  try {
    const device = await prisma.device.findFirst({
      where: { name: { contains: 'TjPriok' } }
    });

    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n🔍 Searching for VLAN-related content...\n');

    // Search for all vlan mentions
    const lines = log.content.split('\n');
    let vlanLines = [];
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes('vlan') && 
          !lines[i].includes('set interfaces') &&
          !lines[i].includes('set vlans')) {
        vlanLines.push({
          lineNum: i,
          content: lines[i]
        });
      }
    }

    console.log(`Found ${vlanLines.length} VLAN-related lines:\n`);
    vlanLines.slice(0, 20).forEach(line => {
      console.log(`Line ${line.lineNum}: ${line.content}`);
    });

    // Also search for "inet" which usually appears with IP addresses
    console.log('\n\n🔍 Searching for "inet" (IP addresses)...\n');
    let inetLines = [];
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('inet ') && !lines[i].includes('set ')) {
        inetLines.push({
          lineNum: i,
          content: lines[i]
        });
      }
    }

    console.log(`Found ${inetLines.length} inet lines:\n`);
    inetLines.forEach(line => {
      console.log(`Line ${line.lineNum}: ${line.content}`);
    });

    console.log('\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

searchVlan();
