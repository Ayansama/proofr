import { config } from "dotenv";
config({ path: ".env.local" });
if (!process.env.TEST_DATABASE_URL) {
  console.error("TEST_DATABASE_URL is required for npm test. Set it in .env.local or the environment.");
  process.exit(1);
}
