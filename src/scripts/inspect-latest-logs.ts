import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Get the 3 most recent logs to catch the 'show chassis hardware' output
  const logs = await prisma.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 3
  });

  console.log(`Found ${logs.length} recent logs.`);

  logs.forEach((log, index) => {
    console.log(`\n--- LOG ${index + 1} (Command: ${log.command}) ---`);
    console.log(log.content);
    console.log('-----------------------------------');
  });
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
