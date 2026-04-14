import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding command templates...\n');

  const commands = [
    {
      name: 'Show Version',
      command: 'show version',
      description: 'Display system hardware and software version information'
    },
    {
      name: 'Show Interfaces',
      command: 'show interfaces terse',
      description: 'Display brief interface status information'
    },
    {
      name: 'Show Interface Details',
      command: 'show interfaces',
      description: 'Display detailed interface information'
    },
    {
      name: 'Show Configuration',
      command: 'show configuration',
      description: 'Display the current device configuration'
    },
    {
      name: 'Show Route',
      command: 'show route',
      description: 'Display routing table information'
    },
    {
      name: 'Show BGP Summary',
      command: 'show bgp summary',
      description: 'Display BGP neighbor status summary'
    },
    {
      name: 'Show OSPF Neighbor',
      command: 'show ospf neighbor',
      description: 'Display OSPF neighbor information'
    },
    {
      name: 'Show Chassis Hardware',
      command: 'show chassis hardware',
      description: 'Display chassis hardware components'
    },
    {
      name: 'Show System Alarms',
      command: 'show system alarms',
      description: 'Display active system alarms'
    },
    {
      name: 'Show Log Messages',
      command: 'show log messages | last 50',
      description: 'Display last 50 system log messages'
    },
    {
      name: 'Show System Storage',
      command: 'show system storage',
      description: 'Display system storage usage'
    },
    {
      name: 'Show System Uptime',
      command: 'show system uptime',
      description: 'Display system uptime information'
    },
    {
      name: 'Show ARP',
      command: 'show arp',
      description: 'Display ARP table entries'
    }
  ];

  let count = 0;
  for (const cmd of commands) {
    await prisma.commandtemplate.upsert({
      where: { id: count + 1 },
      update: {
        updatedAt: new Date()
      },
      create: {
        name: cmd.name,
        command: cmd.command,
        description: cmd.description,
        isActive: true,
        updatedAt: new Date()
      }
    });
    count++;
    console.log(`✅ ${count}. ${cmd.name}`);
  }

  console.log(`\n✨ Successfully created ${count} command templates!`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding commands:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
