import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Testing log parsing...\n');

  const logs = await prisma.log.findMany({
    where: {
      command: {
        contains: 'version'
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 1
  });

  if (logs.length === 0) {
    console.log('❌ No version logs found!');
    return;
  }

  const log = logs[0];
  console.log('📋 Testing with latest version log:');
  console.log(`Command: ${log.command}`);
  console.log(`\nContent:\n${log.content}\n`);
  console.log('='.repeat(80));

  const content = log.content;

  // Test hostname parsing
  const hostnameMatch = content.match(/Hostname:\s*([^\n\r]+)/i);
  console.log('\n🔍 Hostname Match:', hostnameMatch ? hostnameMatch[1].trim() : 'NOT FOUND');

  // Test model parsing
  const modelMatch = content.match(/Model:\s*([^\n\r]+)/i);
  console.log('🔍 Model Match:', modelMatch ? modelMatch[1].trim().toUpperCase() : 'NOT FOUND');

  // Test version parsing
  const versionMatch = content.match(/JUNOS\s+(?:Base OS boot|Software Suite)\s*\[([^\]]+)\]/i);
  console.log('🔍 Version Match:', versionMatch ? 'Junos ' + versionMatch[1].trim() : 'NOT FOUND');

  // Test uptime parsing
  const uptimeMatch = content.match(/System booted:\s*([^\n\r]+)/i) ||
                     content.match(/up\s+(\d+\s+days?,\s+\d+:\d+)/i);
  console.log('🔍 Uptime Match:', uptimeMatch ? uptimeMatch[1].trim() : 'NOT FOUND');

  console.log('\n' + '='.repeat(80));
  console.log('\n✅ Parsing test complete!');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
