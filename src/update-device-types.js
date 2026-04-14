const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Update devices based on their names
  // EX2300 devices
  await prisma.device.updateMany({
    where: {
      name: {
        contains: 'EX2300'
      }
    },
    data: {
      type: 'EX-2300'
    }
  });

  // EX2200 devices
  await prisma.device.updateMany({
    where: {
      name: {
        contains: 'EX2200'
      }
    },
    data: {
      type: 'EX-2200'
    }
  });

  console.log('✅ Device types updated successfully!');
  
  // Verify the update
  const devices = await prisma.device.findMany({
    where: {
      status: 'Connected'
    },
    select: {
      name: true,
      type: true,
      status: true
    }
  });
  
  console.log('\n=== UPDATED CONNECTED DEVICES ===');
  console.log(JSON.stringify(devices, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
