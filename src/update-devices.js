const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Update some devices to be EX-2200
  await prisma.device.updateMany({
    where: {
      name: {
        contains: 'Switch'
      }
    },
    data: {
      type: 'EX-2200'
    }
  });

  // Update specific ones to be EX-2300 to show variety
  // Since I don't know exact IDs, I'll just pick one if it exists or create dummy ones if needed.
  // Let's just update the first one found to EX-2300
  const firstDevice = await prisma.device.findFirst({
    where: { type: 'EX-2200' }
  });

  if (firstDevice) {
    await prisma.device.update({
      where: { id: firstDevice.id },
      data: { type: 'EX-2300' }
    });
  }

  console.log('Device types updated successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
