import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Searching for logs containing 'chassis' or 'Serial Number'...");
  
  const logs = await prisma.log.findMany({
    where: {
      OR: [
        { content: { contains: 'chassis' } },
        { content: { contains: 'Serial Number' } },
        { command: { contains: 'chassis' } }
      ]
    },
    take: 5
  });

  if (logs.length > 0) {
    console.log(`Found ${logs.length} potential logs.`);
    logs.forEach((log, index) => {
      console.log(`\n--- Log ${index + 1} (ID: ${log.id}, Command: ${log.command}) ---`);
      console.log(log.content.substring(0, 200) + "..."); // Show preview
    });
  } else {
    console.log("No logs found containing 'chassis' or 'Serial Number'.");
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
