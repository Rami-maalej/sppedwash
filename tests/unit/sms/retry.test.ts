import { describe, expect, it, vi } from "vitest";
import { sendWithRetry } from "@/lib/sms/retry";
import type { SmsProvider } from "@/lib/sms/types";

describe("sendWithRetry", () => {
  it("returns on first success", async () => {
    const provider: SmsProvider = {
      name: "console",
      send: vi.fn().mockResolvedValue({ ok: true, gatewayId: "g1" }),
    };
    const sleep = vi.fn(async () => {});
    const result = await sendWithRetry(provider, "+21626337185", "hi", sleep);
    expect(result).toEqual({ ok: true, gatewayId: "g1", attempts: 1 });
    expect(provider.send).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it("retries 3 times with backoff then fails", async () => {
    const provider: SmsProvider = {
      name: "console",
      send: vi.fn().mockResolvedValue({ ok: false, error: "nope" }),
    };
    const sleep = vi.fn(async () => {});
    const result = await sendWithRetry(provider, "+21626337185", "hi", sleep);
    expect(result.ok).toBe(false);
    expect(result.attempts).toBe(3);
    expect(provider.send).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenNthCalledWith(1, 500);
    expect(sleep).toHaveBeenNthCalledWith(2, 1500);
  });

  it("succeeds after a retry", async () => {
    const send = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, error: "temp" })
      .mockResolvedValueOnce({ ok: true, gatewayId: "g2" });
    const provider: SmsProvider = { name: "console", send };
    const sleep = vi.fn(async () => {});
    const result = await sendWithRetry(provider, "+21626337185", "hi", sleep);
    expect(result).toEqual({ ok: true, gatewayId: "g2", attempts: 2 });
    expect(sleep).toHaveBeenCalledTimes(1);
  });
});
