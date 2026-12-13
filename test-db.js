import { PrismaClient } from "./src/generated/client.ts";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 2,
  connectTimeout: 10000,
});

const prisma = new PrismaClient({ adapter });

try {
  console.log("Testing database connection...");

  await prisma.$connect();

  console.log("Database connection successful!");

  const result = await prisma.$queryRaw`SELECT 1 AS test`;

  console.log("Query successful:", result);
} catch (error) {
  console.error("Database connection failed:");
  console.error(error);
} finally {
  await prisma.$disconnect();
}
