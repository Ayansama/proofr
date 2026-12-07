import { describe, expect, it, vi } from "vitest";
import { sendTestEmail } from "./test-send";

const input = { id: "e890c8eb-5ae5-46e5-8406-ea79feaf7b70", recipient: "self@example.com", subject: "Exact subject", body: "Exact edited body" };
describe("Resend test sending", () => {
  it("sends the exact snapshot with one idempotency key", async () => {
    const fetcher = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.headers).toMatchObject({ "Idempotency-Key": `test-send/${input.id}` });
      expect(JSON.parse(init.body as string)).toMatchObject({ to: [input.recipient], subject: input.subject, text: input.body });
      return Response.json({ id: "resend-123" });
    });
    expect(await sendTestEmail(input, fetcher as typeof fetch)).toEqual({ status: "provider_accepted", providerId: "resend-123" });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("distinguishes rejection from uncertain response without retrying", async () => {
    const rejected = vi.fn(async () => Response.json({ message: "bad sender" }, { status: 422 }));
    expect((await sendTestEmail(input, rejected as typeof fetch)).status).toBe("failed");
    expect(rejected).toHaveBeenCalledTimes(1);
    const timeout = vi.fn(async () => { throw new Error("timeout"); });
    expect((await sendTestEmail(input, timeout as typeof fetch)).status).toBe("uncertain");
    expect(timeout).toHaveBeenCalledTimes(1);
    const serverError = vi.fn(async () => Response.json({}, { status: 503 }));
    expect((await sendTestEmail(input, serverError as typeof fetch)).status).toBe("uncertain");
    expect(serverError).toHaveBeenCalledTimes(1);
  });
});
