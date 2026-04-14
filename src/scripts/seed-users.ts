import { PrismaClient } from '@prisma/client';
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding users...');

  // Hash passwords
  const engineerPassword = await bcrypt.hash('engineer123', 10);
  const managerPassword = await bcrypt.hash('manager123', 10);

  // Create engineer user
  const engineer = await prisma.user.upsert({
    where: { username: 'engineer' },
    update: {
      updatedAt: new Date()
    },
    create: {
      username: 'engineer',
      email: 'engineer@juniper.local',
      password: engineerPassword,
      role: 'engineer',
      updatedAt: new Date()
    }
  });

  console.log('✅ Engineer user created:', engineer.username);

  // Create manager user
  const manager = await prisma.user.upsert({
    where: { username: 'manager' },
    update: {
      updatedAt: new Date()
    },
    create: {
      username: 'manager',
      email: 'manager@juniper.local',
      password: managerPassword,
      role: 'administrator',
      updatedAt: new Date()
    }
  });

  console.log('✅ Manager user created:', manager.username);
  console.log('\n📋 Demo Accounts:');
  console.log('   Engineer: engineer / engineer123');
  console.log('   Administrator: manager / manager123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding users:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
