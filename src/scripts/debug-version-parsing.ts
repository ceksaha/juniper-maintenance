
import { prisma } from '../utils/db';

async function main() {
  try {
    // Find the device first to get the ID
    const device = await prisma.device.findFirst({
      where: { name: 'EX2300-24P' }
    });

    if (!device) {
      console.log('Device not found');
      return;
    }

    console.log(`Device ID: ${device.id}`);

    // Get the latest log for this device
    const log = await prisma.log.findFirst({
      where: { deviceId: device.id },
      orderBy: { createdAt: 'desc' }
    });

    if (!log) {
      console.log('No logs found for this device');
      return;
    }

    console.log('--- Checking for Version String ---');
    const content = log.content;
    const versionMatch = content.match(/JUNOS\s+(?:Base OS boot|Software Suite|Software Release)\s*\[([^\]]+)\]/i);
    
    if (versionMatch) {
        console.log('MATCH FOUND:', versionMatch[1]);
    } else {
        console.log('NO MATCH FOUND');
        // Print lines containing "JUNOS" to see what's there
        const lines = content.split('\n');
        const junosLines = lines.filter(l => l.includes('JUNOS'));
        console.log('Lines containing JUNOS:');
        junosLines.forEach(l => console.log(l));
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
