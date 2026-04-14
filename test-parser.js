// Test parser dengan log yang ada (tanpa import TypeScript)
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Copy parseEnvironment function langsung (dari logParsers.ts)
const parseEnvironment = (logContent) => {
  const environment = [];
  if (!logContent) return environment;

  // Parse 'show chassis environment' output (standard format)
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

  // FALLBACK: Parse from 'show chassis routing-engine' if no environment data found
  if (environment.length === 0) {
    console.log('⚠️  No data from "show chassis environment", trying "show chassis routing-engine"...');
    
    // Pattern 1: "Temperature                 41 degrees C / 105 degrees F"
    const routingEngineTempRegex = /(Temperature|CPU temperature)\s+(\d+)\s+degrees\s+C/gi;
    let tempMatch;
    while ((tempMatch = routingEngineTempRegex.exec(logContent)) !== null) {
      environment.push({
        item: tempMatch[1].trim(),
        value: `${tempMatch[2]}°C`,
        status: 'OK'
      });
    }

    // Pattern 2: Look for fan status in hardware output
    const fanStatusRegex = /(Fan Tray \d+).*?(Airflow|AFO|AFI)/gi;
    let fanMatch;
    while ((fanMatch = fanStatusRegex.exec(logContent)) !== null) {
      environment.push({
        item: fanMatch[1].trim(),
        value: 'Running',
        status: 'OK'
      });
    }

    // Pattern 3: Power supply status
    const powerRegex = /(Power.*?Supply \d+)\s+(OK|Failed)/gi;
    let powerMatch;
    while ((powerMatch = powerRegex.exec(logContent)) !== null) {
      environment.push({
        item: powerMatch[1].trim(),
        value: 'Active',
        status: powerMatch[2]
      });
    }
  }

  console.log(`✅ parseEnvironment found ${environment.length} items`);
  return environment;
};

async function testParser() {
  try {
    const latestLog = await prisma.log.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { device: true }
    });

    if (!latestLog) {
      console.log('❌ No logs found');
      return;
    }

    console.log('\n📊 Testing Parser:');
    console.log('Device:', latestLog.device.name);
    console.log('Location:', latestLog.device.location);
    console.log('Log length:', latestLog.content.length, 'bytes');

    // Test parseEnvironment
    console.log('\n🔍 Running parseEnvironment...');
    const environment = parseEnvironment(latestLog.content);

    console.log('\n' + '='.repeat(60));
    console.log('✅ RESULT:');
    console.log('='.repeat(60));
    console.log('Environment items found:', environment.length);
    
    if (environment.length > 0) {
      console.log('\n🌡️  Environment Data:');
      environment.forEach((item, idx) => {
        console.log(`  ${idx + 1}. ${item.item}: ${item.value} (${item.status})`);
      });
      console.log('\n✅ SUCCESS! Environment data akan muncul di laporan.');
    } else {
      console.log('\n❌ Still no environment data!');
      console.log('\nDebugging...');
      
      const hasTemp = latestLog.content.includes('degrees C');
      const hasFan = latestLog.content.includes('Fan');
      const hasPower = latestLog.content.includes('Power');
      
      console.log('Has "degrees C":', hasTemp);
      console.log('Has "Fan":', hasFan);
      console.log('Has "Power":', hasPower);
      
      if (hasTemp) {
        console.log('\nTemperature lines in log:');
        const lines = latestLog.content.split('\n');
        const tempLines = lines.filter(l => l.includes('degrees'));
        tempLines.slice(0, 5).forEach(l => console.log('  -', l.trim()));
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testParser();
