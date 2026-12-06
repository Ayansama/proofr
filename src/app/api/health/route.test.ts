import { describe, expect, it, vi } from "vitest";
vi.mock("@/db/client", () => ({ getPool: vi.fn() }));
import { getPool } from "@/db/client";
import { GET } from "./route";

describe("health endpoint", () => {
  it("returns 503 without leaking database errors", async () => {
    vi.mocked(getPool).mockImplementation(() => {
      throw new Error("private connection detail");
    });
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: "unavailable" });
  });
});
