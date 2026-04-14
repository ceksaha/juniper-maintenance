import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking command templates in database...\n');

  const commands = await prisma.commandtemplate.findMany({
    orderBy: {
      id: 'asc'
    }
  });

  console.log(`📊 Total command templates found: ${commands.length}\n`);

  if (commands.length > 0) {
    console.log('📋 Command Template List:');
    commands.forEach((cmd, index) => {
      console.log(`\n${index + 1}. ID: ${cmd.id}`);
      console.log(`   Name: ${cmd.name}`);
      console.log(`   Command: ${cmd.command}`);
      console.log(`   Description: ${cmd.description || 'N/A'}`);
      console.log(`   Active: ${cmd.isActive}`);
    });
  } else {
    console.log('⚠️  No command templates found in database!');
  }
}

main()
  .catch((e) => {
    console.error('❌ Error checking commands:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
