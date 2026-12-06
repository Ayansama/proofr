import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://localhost:3000" },
  webServer: {
    command: `"${process.execPath}" node_modules/next/dist/bin/next dev --webpack`,
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
