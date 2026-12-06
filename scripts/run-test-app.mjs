import { config } from "dotenv";
config({ path: ".env.local" });
if (!process.env.TEST_DATABASE_URL) throw new Error("TEST_DATABASE_URL required");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.argv = [process.argv[0], process.argv[1], "dev", "--webpack", "-p", process.env.TEST_APP_PORT ?? "3100"];
await import("next/dist/bin/next");
