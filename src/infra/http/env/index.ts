import "dotenv/config";
import { parseEnv } from "@neon/env";
import { z } from "zod";
import neonConfig from "../../../../neon.ts";

const neonEnv = parseEnv(neonConfig, ["DATABASE_URL"]);

const envSchema = z.object({
  NODE_ENV: z.enum(["dev", "test", "production"]).default("dev"),
  JWT_SECRET: z.string(),
  PORT: z.coerce.number(),
  DATABASE_URL_UNPOOLED: z.string().optional(),
  DIRECT_URL: z.string().optional(),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  DB_POOL_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  DB_POOL_CONNECTION_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  OUTBOX_MODE: z.enum(["ondemand", "polling"]).default("ondemand"),
  OUTBOX_POLL_INTERVAL_MS: z.coerce.number().int().positive().default(5000),
  CLOUDINARY_CLOUD_NAME: z.string(),
  CLOUDINARY_API_KEY: z.string(),
  CLOUDINARY_API_SECRET: z.string(),
  STRIPE_SECRET_KEY: z.string().default("dummy_stripe_secret_key"),
  ADMIN_EMAIL: z.string().email().optional(),
  AI_ENCRYPTION_KEY: z.string().min(32),
});

const _env = envSchema.safeParse(process.env);

if (_env.success === false) {
  console.error("Invalid environment variables", _env.error.format());

  throw new Error("Invalid environment variables");
}

export const env = {
  ..._env.data,
  DATABASE_URL: neonEnv.postgres.databaseUrl,
};
