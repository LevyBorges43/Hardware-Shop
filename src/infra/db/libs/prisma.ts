import "dotenv/config";
import { PrismaClient } from "#generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: parsePositiveInt(process.env.DB_POOL_MAX, 10),
  idleTimeoutMillis: parsePositiveInt(process.env.DB_POOL_IDLE_TIMEOUT_MS, 15_000),
  connectionTimeoutMillis: parsePositiveInt(
    process.env.DB_POOL_CONNECTION_TIMEOUT_MS,
    10_000
  ),
  allowExitOnIdle: true,
});

// Prevent unhandled error crashes when Neon auto-suspends idle compute connections
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

function createPrismaClient(): PrismaClient {
  const log =
    process.env.NODE_ENV === "dev"
      ? [{ emit: "stdout" as const, level: "query" as const }]
      : [];

  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter, log });
}

export const db = createPrismaClient();

export async function closeDatabase(): Promise<void> {
  await db.$disconnect();
  await pool.end();
}
