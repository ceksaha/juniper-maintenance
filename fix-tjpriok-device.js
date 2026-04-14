// Script untuk fix device Tanjung Priok ke Serial PERMANENT
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixTjPriokDevice() {
  try {
    console.log('\n🔧 Fixing SW-KPPBC-TjPriok device...\n');
    
    // Update device
    const updated = await prisma.device.update({
      where: { id: 9 },
      data: {
        connectionType: 'Serial',
        port: 'COM6', // Sesuai dengan port yang benar
        ipAddress: '127.0.0.1', // Serial devices use localhost
        updatedAt: new Date()
      }
    });

    console.log('✅ Device updated successfully!');
    console.log(`   ID: ${updated.id}`);
    console.log(`   Name: ${updated.name}`);
    console.log(`   Type: ${updated.connectionType}`);
    console.log(`   Port: ${updated.port}`);
    console.log(`   IP: ${updated.ipAddress}\n`);

    console.log('🎉 Done! Device is now SERIAL with COM6');
    console.log('📝 Note: Jangan edit device via UI, langsung pakai Web Serial API\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixTjPriokDevice();
