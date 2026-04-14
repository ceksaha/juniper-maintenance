// Jalankan di server production untuk cek environment data
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkEnvironment() {
  try {
    // Get latest log
    const latestLog = await prisma.log.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { device: true }
    });

    if (!latestLog) {
      console.log('❌ No logs found');
      return;
    }

    console.log('\n📊 Latest Log:');
    console.log('Device:', latestLog.device.name);
    console.log('Location:', latestLog.device.location);
    console.log('Created At:', latestLog.createdAt);
    console.log('Content length:', latestLog.content.length, 'bytes');

    // Check if environment command exists
    const hasEnvCommand = latestLog.content.includes('show chassis environment');
    console.log('\n🔍 Has "show chassis environment":', hasEnvCommand);

    if (!hasEnvCommand) {
      console.log('\n⚠️  WARNING: Log does not contain environment data!');
      console.log('Solution: Re-pull logs from device to get environment data');
      return;
    }

    // Find environment section
    const lines = latestLog.content.split('\n');
    const envLines = lines.filter(line => 
      line.includes('FPC') || 
      line.includes('Routing Engine') || 
      line.includes('Fan') ||
      line.includes('degrees') ||
      line.includes('RPM')
    );

    console.log('\n📝 Environment-related lines found:', envLines.length);
    
    if (envLines.length > 0) {
      console.log('\nSample lines:');
      envLines.slice(0, 10).forEach((line, idx) => {
        console.log(`  ${idx + 1}. ${line.trim()}`);
      });
    } else {
      console.log('\n⚠️  No environment data found in log');
      console.log('This could mean:');
      console.log('1. Device does not support "show chassis environment"');
      console.log('2. Command failed to execute');
      console.log('3. Output format is different');
    }

    // Test parsing
    const parseEnvironment = (logContent) => {
      const environment = [];
      if (!logContent) return environment;

      // Parse temperature
      const tempRegex = /(FPC\s+\d+\s+\w+|Routing Engine)\s+(\d+)\s+degrees\s+C.*?(OK|Testing|Failed)/gi;
      let match;

      while ((match = tempRegex.exec(logContent)) !== null) {
        environment.push({
          item: match[1].trim(),
          value: `${match[2]}°C`,
          status: match[3]
        });
      }

      // Parse fans
      const fanRegex = /(Fan\s+\d+)\s+\d+\s+RPM\s+(OK|Failed)/gi;
      while ((match = fanRegex.exec(logContent)) !== null) {
        environment.push({
          item: match[1].trim(),
          value: 'Running',
          status: match[2]
        });
      }

      return environment;
    };

    const parsed = parseEnvironment(latestLog.content);
    console.log('\n✅ Parsed environment items:', parsed.length);
    
    if (parsed.length > 0) {
      console.log('\nParsed data:');
      parsed.forEach((item, idx) => {
        console.log(`  ${idx + 1}. ${item.item}: ${item.value} (${item.status})`);
      });
    } else {
      console.log('\n❌ PARSING FAILED!');
      console.log('The regex patterns do not match the log format');
      console.log('\nShowing environment section of log:');
      
      // Find and show environment section
      const envStart = latestLog.content.indexOf('show chassis environment');
      if (envStart !== -1) {
        const section = latestLog.content.substring(envStart, envStart + 1000);
        console.log('---START---');
        console.log(section);
        console.log('---END---');
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkEnvironment();
