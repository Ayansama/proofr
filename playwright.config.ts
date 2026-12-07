import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://localhost:3100" },
  webServer: {
    command: `"${process.execPath}" scripts/run-test-app.mjs`,
    url: "http://localhost:3100",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
