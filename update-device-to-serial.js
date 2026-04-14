// Script untuk update device ke Serial type
// Run dengan: node update-device-to-serial.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateDeviceToSerial() {
  try {
    console.log('🔍 Mencari device "Switch XTTPE"...\n');
    
    // Find device
    const device = await prisma.device.findFirst({
      where: {
        OR: [
          { name: { contains: 'XTTPE' } },
          { name: { contains: 'Switch' } }
        ]
      }
    });

    if (!device) {
      console.log('❌ Device tidak ditemukan');
      return;
    }

    console.log('📋 Device ditemukan:');
    console.log(`   ID: ${device.id}`);
    console.log(`   Name: ${device.name}`);
    console.log(`   Current Type: ${device.connectionType}`);
    console.log(`   Current Port: ${device.port}\n`);

    // Update to Serial
    console.log('🔄 Mengupdate device ke Serial...\n');
    
    const updated = await prisma.device.update({
      where: { id: device.id },
      data: {
        connectionType: 'Serial',
        port: 'COM3', // Ganti sesuai port yang benar
        ipAddress: '127.0.0.1' // Serial devices don't need real IP
      }
    });

    console.log('✅ Device berhasil diupdate!');
    console.log(`   ID: ${updated.id}`);
    console.log(`   Name: ${updated.name}`);
    console.log(`   New Type: ${updated.connectionType}`);
    console.log(`   New Port: ${updated.port}`);
    console.log(`   IP Address: ${updated.ipAddress}\n`);

    console.log('🎉 Selesai! Refresh browser untuk melihat perubahan.');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateDeviceToSerial();
