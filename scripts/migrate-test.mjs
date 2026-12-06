import { config } from "dotenv";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

config({ path: ".env.local" });
if (!process.env.TEST_DATABASE_URL) throw new Error("TEST_DATABASE_URL required");
const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
try { await migrate(drizzle(pool), { migrationsFolder: "drizzle" }); console.log("Test database migrations applied."); }
finally { await pool.end(); }
