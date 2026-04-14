// Script untuk list semua devices
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listAllDevices() {
  try {
    const devices = await prisma.device.findMany({
      orderBy: { id: 'asc' }
    });

    console.log('\n📋 DAFTAR SEMUA DEVICES:\n');
    console.log('═'.repeat(80));
    
    devices.forEach(device => {
      console.log(`ID: ${device.id}`);
      console.log(`Name: ${device.name}`);
      console.log(`Type: ${device.connectionType || 'N/A'}`);
      console.log(`Port: ${device.port || 'N/A'}`);
      console.log(`IP: ${device.ipAddress || 'N/A'}`);
      console.log(`Location: ${device.location || 'N/A'}`);
      console.log(`Status: ${device.status || 'N/A'}`);
      console.log('─'.repeat(80));
    });

    console.log(`\n✅ Total: ${devices.length} devices\n`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listAllDevices();
