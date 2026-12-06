import { describe, expect, it } from "vitest";
import { hashToken, newToken, expiry } from "./session";
describe("demo tokens", () => {
  it("creates opaque, distinct 256-bit tokens", () => {
    const a = newToken(),
      b = newToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(b).not.toBe(a);
    expect(hashToken(a)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashToken(a)).not.toContain(a);
  });
  it("expires after about fourteen days", () => {
    const days = (expiry().getTime() - Date.now()) / 86400000;
    expect(days).toBeGreaterThan(13.99);
    expect(days).toBeLessThan(14.01);
  });
});
