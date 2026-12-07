import { describe, expect, it } from "vitest";
import { isSameOrigin } from "./same-origin";

const request = (headers: Record<string, string>) => new Request("http://localhost:3000/api/outreach", { headers });

describe("same-origin checks behind a proxy", () => {
  it("accepts a direct same-origin browser request", () => {
    expect(isSameOrigin(request({ origin: "http://localhost:3000" }))).toBe(true);
  });
  it("accepts the public host and scheme supplied by the proxy", () => {
    expect(isSameOrigin(request({ origin: "https://proofr.example", host: "proofr.example", "x-forwarded-proto": "https" }))).toBe(true);
  });
  it("rejects a different browser origin even when a public host is forwarded", () => {
    expect(isSameOrigin(request({ origin: "https://other.example", "x-forwarded-host": "proofr.example", "x-forwarded-proto": "https" }))).toBe(false);
  });
  it("rejects malformed forwarded hosts", () => {
    expect(isSameOrigin(request({ origin: "https://proofr.example", "x-forwarded-host": "proofr.example, other.example", "x-forwarded-proto": "https" }))).toBe(false);
  });
});
