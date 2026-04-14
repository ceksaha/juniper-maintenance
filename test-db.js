const { PrismaClient } = require('@prisma/client');

console.log("🔄 Testing Database Connection...");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

const prisma = new PrismaClient();

async function main() {
  try {
    // 1. Cek koneksi
    console.log("⏳ Connecting to database...");
    await prisma.$connect();
    console.log("✅ Connection SUCCESS!");

    // 2. Cek data user
    console.log("⏳ Fetching users...");
    const count = await prisma.user.count();
    console.log(`✅ Found ${count} users in database.`);

    // 3. Cek user admin/engineer
    const users = await prisma.user.findMany({
      select: { username: true, role: true }
    });
    console.log("📋 User List:");
    users.forEach(u => console.log(`   - ${u.username} (${u.role})`));

  } catch (e) {
    console.error("❌ CONNECTION FAILED!");
    console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
