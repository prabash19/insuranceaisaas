import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const insurers = [
    { name: "AMI", code: "INS_A" },
    { name: "AA", code: "INS_B" },
    { name: "QBE", code: "INS_C" },
    { name: "TOWER", code: "INS_D" },
    { name: "SCHS", code: "INS_E" },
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
