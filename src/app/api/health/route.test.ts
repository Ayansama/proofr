import { describe, expect, it, vi } from "vitest";
vi.mock("@/db/client", () => ({ getPool: vi.fn() }));
import { getPool } from "@/db/client";
import { GET } from "./route";

describe("health endpoint", () => {
  it("returns 503 without leaking database errors", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const previousUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = "postgres://example.invalid/test";
    vi.mocked(getPool).mockImplementation(() => {
      throw Object.assign(new Error("private connection detail"), { code: "28P01" });
    });
    try {
      const response = await GET();
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ status: "unavailable" });
      expect(log).toHaveBeenCalledWith("Database health check failed", { code: "28P01" });
      expect(JSON.stringify(log.mock.calls)).not.toContain("private connection detail");
    } finally {
      if (previousUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = previousUrl;
      log.mockRestore();
    }
  });

  it("logs a safe code when the database URL is missing", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const previousUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    vi.mocked(getPool).mockImplementation(() => {
      throw new Error("DATABASE_URL is not configured");
    });
    try {
      expect((await GET()).status).toBe(503);
      expect(log).toHaveBeenCalledWith("Database health check failed", {
        code: "DATABASE_URL_MISSING",
      });
      expect(JSON.stringify(log.mock.calls)).not.toContain("DATABASE_URL is not configured");
    } finally {
      if (previousUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = previousUrl;
      log.mockRestore();
    }
  });
});
