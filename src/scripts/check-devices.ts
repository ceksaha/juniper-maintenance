
import { prisma } from '../utils/db';

async function main() {
  try {
    const devices = await prisma.device.findMany();
    console.log('Devices found:', devices.length);
    console.log(JSON.stringify(devices, null, 2));
  } catch (error) {
    console.error('Error fetching devices:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
