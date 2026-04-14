const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Mencari log terakhir untuk device 'Priok'...");
  
  // Ambil log terakhir dari device dengan nama yang mengandung "Priok"
  const log = await prisma.log.findFirst({
    where: {
      device: {
        name: {
          contains: 'Priok'
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    include: {
      device: true
    }
  });

  if (log) {
    console.log("\n=== DEVICE INFO ===");
    console.log("ID:", log.device.id);
    console.log("Name:", log.device.name);
    console.log("Connection Type:", log.device.connectionType);
    console.log("Created At:", log.createdAt);
    
    console.log("\n=== RAW LOG CONTENT (First 3000 chars) ===");
    // Tampilkan log mentah, ganti newline dengan simbol agar terlihat formatnya
    console.log(log.content.substring(0, 3000)); 
    console.log("\n=== END OF PREVIEW ===");
  } else {
    console.log("❌ Log tidak ditemukan untuk device dengan nama 'Priok'");
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
