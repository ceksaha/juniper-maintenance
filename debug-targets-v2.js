const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Checking prisma keys...');
    const keys = Object.keys(prisma);
    console.log('Keys starting with m:', keys.filter(k => k.startsWith('m')));

    console.log('\nTrying prisma.maintenancetarget.findMany...');
    if (prisma.maintenancetarget) {
        const targets = await prisma.maintenancetarget.findMany({
            include: { user: true }
        });
        console.log(`Found ${targets.length} targets.`);
        if (targets.length > 0) {
            console.log('Sample target:', JSON.stringify(targets[0], null, 2));
        }
    } else {
        console.log('prisma.maintenancetarget is undefined');
    }

    console.log('\nTrying prisma.maintenanceTarget.findMany...');
    if (prisma.maintenanceTarget) {
        const targets = await prisma.maintenanceTarget.findMany();
        console.log(`Found ${targets.length} targets.`);
    } else {
        console.log('prisma.maintenanceTarget is undefined');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
