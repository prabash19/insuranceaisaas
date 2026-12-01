import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const insurers = [
    { name: "Insurer A", code: "INS_A" },
    { name: "Insurer B", code: "INS_B" },
    { name: "Insurer C", code: "INS_C" },
    { name: "Insurer D", code: "INS_D" },
    { name: "Insurer E", code: "INS_E" },
  ];

  for (const insurer of insurers) {
    await prisma.insurer.upsert({
      where: {
        code: insurer.code,
      },
      update: insurer,
      create: insurer,
    });
  }

  console.log("Insurers seeded successfully");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
