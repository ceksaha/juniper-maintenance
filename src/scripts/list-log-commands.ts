import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking all logs...\n');

  const logs = await prisma.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10
  });

  console.log(`📊 Found ${logs.length} logs\n`);

  logs.forEach((log, index) => {
    console.log(`${index + 1}. Command: "${log.command}"`);
    console.log(`   Created: ${log.createdAt}`);
    console.log(`   Content length: ${log.content.length} chars`);
    console.log(`   Content preview: ${log.content.substring(0, 100)}...`);
    console.log('');
  });
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
