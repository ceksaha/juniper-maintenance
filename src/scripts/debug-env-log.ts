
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

    console.log('--- Checking for Environment Data ---');
    const content = log.content;
    
    // Check if the command was even sent/recorded
    if (content.includes('show chassis environment')) {
        console.log('COMMAND FOUND in log.');
    } else {
        console.log('COMMAND NOT FOUND in log.');
    }

    // Print lines that might be related to environment
    const lines = content.split('\n');
    console.log('\n--- Relevant Log Lines ---');
    lines.forEach(line => {
        if (line.toLowerCase().includes('class') || 
            line.toLowerCase().includes('temp') || 
            line.toLowerCase().includes('fan') || 
            line.toLowerCase().includes('power') ||
            line.toLowerCase().includes('degrees')) {
            console.log(line);
        }
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
