import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const user = await prisma.user.upsert({
    where: { email: "emm.bolu@gmail.com" },
    update: {
      password: hashedPassword,
      role: "ADMIN",
      name: "Emma Admin",
    },
    create: {
      email: "emm.bolu@gmail.com",
      password: hashedPassword,
      role: "ADMIN",
      name: "Emma Admin",
    },
  });

  console.log("Admin created/updated successfully:", user);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());