import { runSeeds } from "./seeds/index";
import { pool } from "./db";

async function main() {
  try {
    console.log("🌱 Database Seeding Started\n");
    await runSeeds();
    console.log("\n✅ All seeds completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Seed failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
