// Script to fix existing device ports in database
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function fixDevicePorts() {
  try {
    console.log('Fetching all devices...');
    const devices = await prisma.device.findMany();
    
    console.log(`Found ${devices.length} devices`);
    
    for (const device of devices) {
      console.log(`\nDevice: ${device.name}`);
      console.log(`  Current port: ${device.port} (type: ${typeof device.port})`);
      console.log(`  Current connectionType: ${device.connectionType}`);
      
      // Update device to ensure proper format
      const updates = {};
      
      // Ensure port is string
      if (typeof device.port === 'number') {
        updates.port = String(device.port);
        console.log(`  -> Converting port to string: "${updates.port}"`);
      }
      
      // Ensure connectionType exists
      if (!device.connectionType) {
        updates.connectionType = 'SSH';
        console.log(`  -> Setting connectionType to: SSH`);
      }
      
      if (Object.keys(updates).length > 0) {
        await prisma.device.update({
          where: { id: device.id },
          data: updates
        });
        console.log(`  ✓ Updated`);
      } else {
        console.log(`  ✓ No updates needed`);
      }
    }
    
    console.log('\n✅ All devices updated successfully!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixDevicePorts();
