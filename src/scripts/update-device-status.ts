import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Updating device statuses...\n');

  // Update all devices with 'Active', 'Online', or 'Offline' status
  const result = await prisma.device.updateMany({
    where: {
      OR: [
        { status: 'Active' },
        { status: 'Online' },
        { status: 'Offline' }
      ]
    },
    data: {
      status: 'Disconnected'
    }
  });

  console.log(`✅ Updated ${result.count} devices to 'Disconnected' status`);
  
  // Show current status
  const devices = await prisma.device.findMany({
    select: {
      id: true,
      name: true,
      status: true
    }
  });

  console.log('\n📋 Current Device Statuses:');
  devices.forEach(device => {
    console.log(`   ${device.id}. ${device.name}: ${device.status}`);
  });
}

main()
  .catch((e) => {
    console.error('❌ Error updating statuses:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
