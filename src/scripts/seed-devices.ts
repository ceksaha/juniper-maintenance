import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding devices...\n');

  // Create device 1 - SSH Device
  const device1 = await prisma.device.upsert({
    where: { id: 1 },
    update: {
      updatedAt: new Date()
    },
    create: {
      name: 'Router-Core-01',
      ipAddress: '192.168.1.1',
      username: 'admin',
      password: 'admin123',
      port: '22',
      connectionType: 'SSH',
      status: 'Disconnected',
      type: 'Router',
      location: 'Data Center A',
      serialNumber: 'JNP-RTR-001',
      updatedAt: new Date()
    }
  });

  console.log('✅ Device 1 created:', device1.name);

  // Create device 2 - Serial Device
  const device2 = await prisma.device.upsert({
    where: { id: 2 },
    update: {
      updatedAt: new Date()
    },
    create: {
      name: 'Switch-Access-01',
      ipAddress: '192.168.1.10',
      username: 'admin',
      password: 'admin123',
      port: 'COM3',
      connectionType: 'Serial',
      status: 'Disconnected',
      type: 'Switch',
      location: 'Office Floor 1',
      serialNumber: 'JNP-SWT-002',
      updatedAt: new Date()
    }
  });

  console.log('✅ Device 2 created:', device2.name);

  console.log('\n📋 Demo Devices:');
  console.log('   1. Router-Core-01 (SSH) - 192.168.1.1:22');
  console.log('   2. Switch-Access-01 (Serial) - COM3');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding devices:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
