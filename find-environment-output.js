// Script untuk cari output environment yang sebenarnya
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findEnvironmentOutput() {
  try {
    const latestLog = await prisma.log.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { device: true }
    });

    if (!latestLog) {
      console.log('❌ No logs found');
      return;
    }

    console.log('\n📊 Analyzing Log:');
    console.log('Device:', latestLog.device.name);
    console.log('Location:', latestLog.device.location);
    console.log('Created At:', latestLog.createdAt);
    console.log('Content length:', latestLog.content.length, 'bytes');

    // Find the environment command section
    const content = latestLog.content;
    const envCommandIndex = content.indexOf('show chassis environment');
    
    if (envCommandIndex === -1) {
      console.log('\n❌ "show chassis environment" not found in log');
      return;
    }

    console.log('\n✅ Found "show chassis environment" at position:', envCommandIndex);
    
    // Extract 2000 characters after the command
    const afterCommand = content.substring(envCommandIndex, envCommandIndex + 2000);
    
    console.log('\n📄 Content after "show chassis environment":');
    console.log('='.repeat(80));
    console.log(afterCommand);
    console.log('='.repeat(80));

    // Try to find next command
    const nextCommandMatch = afterCommand.match(/\n.*?>\s*(show|cli)/);
    if (nextCommandMatch) {
      console.log('\n⚠️  Next command found at:', nextCommandMatch[0]);
      console.log('This means there is NO OUTPUT between commands!');
    }

    // Check if there's any temperature data
    const tempMatches = content.match(/(\d+)\s+degrees\s+[CF]/gi);
    if (tempMatches) {
      console.log('\n🌡️  Temperature data found in log:');
      tempMatches.forEach(match => console.log('  -', match));
    } else {
      console.log('\n❌ No temperature data found anywhere in log');
    }

    // Check for fan data
    const fanMatches = content.match(/Fan.*?(OK|Failed|Spinning)/gi);
    if (fanMatches) {
      console.log('\n🌀 Fan data found in log:');
      fanMatches.forEach(match => console.log('  -', match));
    } else {
      console.log('\n❌ No fan data found anywhere in log');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

findEnvironmentOutput();
