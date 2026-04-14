// Script to populate default command templates
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const defaultCommands = [
  {
    name: 'Info Host',
    command: 'show version',
    description: 'Menampilkan informasi versi dan detail host'
  },
  {
    name: 'Konfigurasi',
    command: 'show configuration',
    description: 'Menampilkan konfigurasi sistem'
  },
  {
    name: 'Hardware Chassis',
    command: 'show chassis hardware',
    description: 'Menampilkan informasi hardware chassis'
  },
  {
    name: 'Firmware Chassis',
    command: 'show chassis firmware',
    description: 'Menampilkan informasi firmware chassis'
  },
  {
    name: 'Environment Chassis',
    command: 'show chassis environment',
    description: 'Menampilkan status environment chassis'
  },
  {
    name: 'Routing Engine',
    command: 'show chassis routing-engine',
    description: 'Menampilkan informasi routing engine'
  },
  {
    name: 'Alarm Chassis',
    command: 'show chassis alarm',
    description: 'Menampilkan alarm chassis'
  },
  {
    name: 'Memory System',
    command: 'show system memory',
    description: 'Menampilkan penggunaan memory sistem'
  },
  {
    name: 'Interfaces Terse',
    command: 'show interfaces terse',
    description: 'Menampilkan ringkasan interfaces'
  },
  {
    name: 'Storage System',
    command: 'show system storage',
    description: 'Menampilkan penggunaan storage sistem'
  },
  {
    name: 'Processes Extensive',
    command: 'show system processes extensive',
    description: 'Menampilkan detail proses sistem'
  },
  {
    name: 'Alarm System',
    command: 'show system alarm',
    description: 'Menampilkan alarm sistem'
  },
  {
    name: 'Log Messages',
    command: 'show log messages',
    description: 'Menampilkan log messages sistem'
  }
];

async function seedCommands() {
  try {
    console.log('Seeding command templates...\n');
    
    for (const cmd of defaultCommands) {
      const existing = await prisma.commandTemplate.findFirst({
        where: { command: cmd.command }
      });
      
      if (existing) {
        console.log(`✓ Command "${cmd.name}" already exists, skipping...`);
      } else {
        await prisma.commandTemplate.create({
          data: cmd
        });
        console.log(`✓ Created command template: ${cmd.name}`);
      }
    }
    
    console.log('\n✅ Command templates seeded successfully!');
  } catch (error) {
    console.error('Error seeding commands:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedCommands();
