import { describe, expect, it, vi } from "vitest";
import { enqueueAndSendSms } from "@/lib/sms/service";
import type { SmsProvider } from "@/lib/sms/types";

function makeAdminMock(opts?: { existing?: unknown; insertError?: { code?: string; message: string } | null }) {
  const updates: unknown[] = [];
  const inserts: unknown[] = [];
  const single = vi.fn().mockResolvedValue(
    opts?.insertError ? { data: null, error: opts.insertError } : { data: { id: "sms-1" }, error: null },
  );
  const selectAfterInsert = vi.fn(() => ({ single }));
  const insert = vi.fn((payload: unknown) => {
    inserts.push(payload);
    return { select: selectAfterInsert };
  });
  const maybeSingle = vi.fn().mockResolvedValue({ data: opts?.existing ?? null, error: null });
  const eqSelect = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq: eqSelect }));
  const eqUpdate = vi.fn(async () => ({ error: null }));
  const update = vi.fn((payload: unknown) => {
    updates.push(payload);
    return { eq: eqUpdate };
  });

  const from = vi.fn(() => ({ select, insert, update }));
  return { from, _updates: updates, _inserts: inserts };
}

describe("enqueueAndSendSms", () => {
  it("does not send twice for same dedupe_key", async () => {
    const admin = makeAdminMock({ existing: { id: "sms-existing", status: "sent", gateway_id: "g-old" } });
    const provider: SmsProvider = { name: "console", send: vi.fn() };

    const result = await enqueueAndSendSms(
      { to: "+21626337185", body: "hi", type: "test", dedupeKey: "same-key" },
      { admin: admin as never, provider, sleepFn: async () => {} },
    );

    expect(result).toEqual({ ok: true, skipped: true, messageId: "sms-existing", gatewayId: "g-old" });
    expect(provider.send).not.toHaveBeenCalled();
    expect(admin._inserts).toHaveLength(0);
  });

  it("queues and sends when not deduped", async () => {
    const admin = makeAdminMock();
    const provider: SmsProvider = { name: "console", send: vi.fn().mockResolvedValue({ ok: true, gatewayId: "g-new" }) };

    const result = await enqueueAndSendSms(
      { to: "+21626337185", body: "hello", type: "test", dedupeKey: "new-key" },
      { admin: admin as never, provider, sleepFn: async () => {} },
    );

    expect(result.ok).toBe(true);
    expect(result.skipped).toBeUndefined();
    expect(result.gatewayId).toBe("g-new");
    expect(provider.send).toHaveBeenCalledTimes(1);
    expect(admin._inserts).toHaveLength(1);
    // pending -> sending -> sent
    expect(admin._updates).toHaveLength(2);
    expect((admin._updates[1] as { status: string }).status).toBe("sent");
  });

  it("marks failed after retries but does not throw", async () => {
    const admin = makeAdminMock();
    const provider: SmsProvider = { name: "console", send: vi.fn().mockResolvedValue({ ok: false, error: "gateway_down" }) };

    const result = await enqueueAndSendSms(
      { to: "+21626337185", body: "hello", type: "test", dedupeKey: "fail-key" },
      { admin: admin as never, provider, sleepFn: async () => {} },
    );

    expect(result.ok).toBe(false);
    expect(result.error).toBe("gateway_down");
    expect(provider.send).toHaveBeenCalledTimes(3);
    const last = admin._updates[admin._updates.length - 1] as { status: string; attempts: number; error: string };
    expect(last.status).toBe("failed");
    expect(last.attempts).toBe(3);
    expect(last.error).toBe("gateway_down");
  });
});
