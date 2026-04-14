// Script untuk memeriksa output show interfaces terse
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkInterfaces() {
  try {
    const device = await prisma.device.findFirst({
      where: { name: { contains: 'TjPriok' } }
    });

    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n📋 SHOW INTERFACES TERSE OUTPUT:\n');
    console.log('═'.repeat(80));
    
    // Extract show interfaces terse section
    const start = log.content.indexOf('show interfaces terse');
    // Find end of section (next command or end of file)
    let end = log.content.indexOf('show chassis environment', start);
    if (end === -1) end = log.content.length;
    
    if (start !== -1) {
      const section = log.content.substring(start, end);
      const lines = section.split('\n');
      
      console.log(`Total lines in section: ${lines.length}`);
      console.log('First 10 lines:');
      console.log(lines.slice(0, 10).join('\n'));
      console.log('\n...\n');
      console.log('Last 10 lines:');
      console.log(lines.slice(-10).join('\n'));
      
      // Count ge- interfaces
      const geInterfaces = lines.filter(l => l.includes('ge-0/0/'));
      console.log(`\nFound ${geInterfaces.length} lines with 'ge-0/0/':`);
      
      // Check which ones are missing
      for (let i = 0; i < 24; i++) {
        const port = `ge-0/0/${i}`;
        const found = geInterfaces.some(l => l.includes(port));
        if (!found) {
          console.log(`❌ Missing: ${port}`);
        }
      }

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

checkInterfaces();
