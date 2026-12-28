import { PrismaClient } from "../../../node_modules/.prisma/client/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

// Use Prisma's PostgreSQL driver adapter for database connections
const adapter = new PrismaPg(process.env.DATABASE_URL ?? "");

export const prisma = new PrismaClient({ adapter });
