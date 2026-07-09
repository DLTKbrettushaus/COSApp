import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Module-level singleton to avoid exhausting connections during hot reload in dev
const globalForDb = global as unknown as { pg: ReturnType<typeof postgres> };
const pg = globalForDb.pg ?? postgres(connectionString);
if (process.env.NODE_ENV !== "production") globalForDb.pg = pg;

export const db = drizzle(pg, { schema });
