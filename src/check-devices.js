const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const devices = await prisma.device.findMany({
    select: {
      id: true,
      name: true,
      type: true,
      status: true,
      location: true
    }
  });

  console.log('=== ALL DEVICES ===');
  console.log(JSON.stringify(devices, null, 2));
  
  console.log('\n=== CONNECTED DEVICES ===');
  const connected = devices.filter(d => d.status === 'Connected');
  console.log(JSON.stringify(connected, null, 2));
  
  console.log('\n=== TYPE SUMMARY (Connected Only) ===');
  const typeCounts = connected.reduce((acc, d) => {
    const type = d.type || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  console.log(typeCounts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
