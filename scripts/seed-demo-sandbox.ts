import "dotenv/config";
import { prisma } from "@/lib/prisma";
import { resetAndSeedDemoDatabase } from "@/modules/demo/demo-seed-service";

async function main() {
  const summary = await resetAndSeedDemoDatabase({ force: true });
  console.log("Demo sandbox seeded successfully:", JSON.stringify(summary, null, 2));
}

main()
  .catch((error) => {
    console.error("Demo sandbox seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
