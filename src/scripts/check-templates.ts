import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const commands = await prisma.commandtemplate.findMany();
  console.log("--- Command Templates ---");
  commands.forEach(cmd => {
    console.log(`ID: ${cmd.id} | Name: ${cmd.name} | Command: ${cmd.command}`);
  });
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
