import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking recent logs...\n');

  const logs = await prisma.log.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      device: {
        select: {
          name: true
        }
      }
    }
  });

  console.log(`📊 Found ${logs.length} recent logs\n`);

  logs.forEach((log, index) => {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`Log #${index + 1}`);
    console.log(`Device: ${log.device.name}`);
    console.log(`Command: ${log.command || 'N/A'}`);
    console.log(`Created: ${log.createdAt}`);
    console.log(`Content Preview (first 500 chars):`);
    console.log('-'.repeat(80));
    console.log(log.content.substring(0, 500));
    console.log('-'.repeat(80));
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
