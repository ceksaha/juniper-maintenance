
import { prisma } from '../utils/db';

async function main() {
  try {
    const device = await prisma.device.findFirst({
      where: { name: 'EX2300-24P' }
    });

    if (!device) {
      console.log('Device not found');
      return;
    }

    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    if (!log) {
      console.log('No logs found');
      return;
    }

    const content = log.content;
    console.log('--- Testing Regex against Log Content ---');
    
    // Regex 1
    const regex1 = /JUNOS\s+(?:Base OS boot|Software Suite|Software Release)\s*\[([^\]]+)\]/i;
    const match1 = content.match(regex1);
    console.log('Regex 1 (Standard):', match1 ? `MATCH: ${match1[1]}` : 'NO MATCH');

    // Regex 2 (Fallback)
    const regex2 = /JUNOS\s+Openconfig\s*\[([^\]]+)\]/i;
    const match2 = content.match(regex2);
    console.log('Regex 2 (Openconfig):', match2 ? `MATCH: ${match2[1]}` : 'NO MATCH');

    // Manual loop for all matches
    console.log('\n--- All JUNOS [...] patterns found ---');
    const globalRegex = /JUNOS\s+([a-zA-Z0-9\s]+)\s*\[([^\]]+)\]/gi;
    let m;
    while ((m = globalRegex.exec(content)) !== null) {
        console.log(`Type: "${m[1].trim()}", Version: "${m[2]}"`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
