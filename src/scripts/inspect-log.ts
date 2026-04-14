import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const logs = await prisma.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 1
  });

  if (logs.length > 0) {
    console.log('--- LOG CONTENT START ---');
    console.log(logs[0].content);
    console.log('--- LOG CONTENT END ---');
  } else {
    console.log('No logs found.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
