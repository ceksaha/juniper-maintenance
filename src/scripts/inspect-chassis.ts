import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const logs = await prisma.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 1
  });

  if (logs.length > 0) {
    const content = logs[0].content;
    console.log('--- Searching for "chassis hardware" in latest log ---');
    
    const chassisIndex = content.indexOf('show chassis hardware');
    if (chassisIndex !== -1) {
      // Show 500 characters starting from the command
      console.log(content.substring(chassisIndex, chassisIndex + 500));
    } else {
      console.log('Command "show chassis hardware" not found in the latest log.');
      // Print the beginning of the log to see what commands ARE there
      console.log('--- Log Start ---');
      console.log(content.substring(0, 500));
    }
  } else {
    console.log('No logs found.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
