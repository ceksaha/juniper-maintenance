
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

    console.log('--- Latest Log Content (First 2000 chars) ---');
    console.log(log.content.substring(0, 2000));
    console.log('--------------------------');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
