import { defineConfig } from "vitest/config";
import { config } from "dotenv";
config({ path: ".env.local" });
export default defineConfig({
  test: { environment: "node", include: ["src/**/*.test.ts", "scripts/**/*.test.mjs"] },
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
});
