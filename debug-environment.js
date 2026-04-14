// Debug script untuk cek kenapa environment kosong
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const parseEnvironment = (logContent) => {
  const environment = [];
  if (!logContent) return environment;

  console.log('\n🔍 DEBUGGING ENVIRONMENT PARSING');
  console.log('================================');
  console.log('Log Content Length:', logContent.length);
  console.log('Has "show chassis environment":', logContent.includes('show chassis environment'));
  
  // Check for sample environment output
  const sampleLines = logContent.split('\n').filter(line => 
    line.includes('FPC') || 
    line.includes('Routing Engine') || 
    line.includes('Fan') ||
    line.includes('degrees') ||
    line.includes('RPM')
  );
  
  console.log('\n📝 Sample Environment Lines Found:', sampleLines.length);
  if (sampleLines.length > 0) {
    console.log('First 5 lines:');
    sampleLines.slice(0, 5).forEach(line => console.log('  -', line));
  }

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

  console.log('\n✅ Environment Items Parsed:', environment.length);
  if (environment.length > 0) {
    console.log('Sample items:');
    environment.slice(0, 3).forEach(item => console.log('  -', item));
  }

  return environment;
};

async function main() {
  try {
    // Get latest log
    const latestLog = await prisma.log.findFirst({
      orderBy: { timestamp: 'desc' },
      include: { device: true }
    });

    if (!latestLog) {
      console.log('❌ No logs found in database');
      return;
    }

    console.log('\n📊 Latest Log Info:');
    console.log('Device:', latestLog.device.name);
    console.log('Location:', latestLog.device.location);
    console.log('Timestamp:', latestLog.timestamp);
    console.log('Content Length:', latestLog.content.length, 'bytes');

    // Parse environment
    const environment = parseEnvironment(latestLog.content);

    console.log('\n' + '='.repeat(50));
    console.log('FINAL RESULT:');
    console.log('='.repeat(50));
    console.log('Environment items:', environment.length);
    
    if (environment.length === 0) {
      console.log('\n⚠️  ENVIRONMENT IS EMPTY!');
      console.log('\nPossible reasons:');
      console.log('1. Log does not contain "show chassis environment" output');
      console.log('2. Output format does not match regex patterns');
      console.log('3. Device does not support environment monitoring');
      
      // Show a sample of the log
      console.log('\n📄 First 1000 characters of log:');
      console.log(latestLog.content.substring(0, 1000));
    } else {
      console.log('\n✅ Environment data found:');
      environment.forEach((item, idx) => {
        console.log(`${idx + 1}. ${item.item}: ${item.value} (${item.status})`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
