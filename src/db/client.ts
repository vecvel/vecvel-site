import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __vecvelPool: Pool | undefined;
}

function getPool(): Pool {
  if (!global.__vecvelPool) {
    const rawUrl = process.env.DATABASE_URL || "";
    // Normalize sslmode=require to sslmode=verify-full to prevent pg-connection-string warning
    const connStr =
      rawUrl.includes("sslmode=require") && !rawUrl.includes("uselibpqcompat")
        ? rawUrl.replace("sslmode=require", "sslmode=verify-full")
        : rawUrl;

    global.__vecvelPool = new Pool({
      connectionString: connStr,
      max: 10,
    });
  }
  return global.__vecvelPool;
}

export const pool = getPool();
export const db = drizzle(pool, { schema });

export async function getDb() {
  return db;
}
