import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  try {
    console.log('Checking database connection...');
    // Try to count reports
    const count = await prisma.report.count();
    console.log(`Found ${count} reports.`);
    
    // Try to create a dummy report to verify schema
    console.log('Attempting to create a test report...');
    const testReport = await prisma.report.create({
      data: {
        data: JSON.stringify({ test: true }),
        type: 'test_check',
        filePath: null
      }
    });
    console.log('Successfully created test report with ID:', testReport.id);
    
    // Clean up
    await prisma.report.delete({ where: { id: testReport.id } });
    console.log('Test report cleaned up.');
    console.log('DATABASE IS READY AND SCHEMA IS CORRECT.');
  } catch (error) {
    console.error('DATABASE CHECK FAILED:', error);
  } finally {
    await prisma.$disconnect();
  }
}

check();
