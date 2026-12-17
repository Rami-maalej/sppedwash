import { describe, expect, it, vi } from "vitest";
import { AndroidGatewaySms } from "@/lib/sms/android-gateway";

describe("AndroidGatewaySms", () => {
  it("posts the expected payload with basic auth", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      status: 202,
      json: async () => ({ id: "msg-123", state: "Pending" }),
    }) as unknown as typeof fetch;

    const provider = new AndroidGatewaySms({
      url: "https://api.sms-gate.app/3rdparty/v1/messages",
      username: "user",
      password: "pass",
      deviceId: "dev-1",
      fetchImpl,
    });

    const result = await provider.send({ to: "+21626337185", body: "Test" });
    expect(result).toEqual({ ok: true, gatewayId: "msg-123", raw: { id: "msg-123", state: "Pending" } });

    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.sms-gate.app/3rdparty/v1/messages");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      `Basic ${Buffer.from("user:pass").toString("base64")}`,
    );
    expect(JSON.parse(String(init.body))).toEqual({
      textMessage: { text: "Test" },
      phoneNumbers: ["+21626337185"],
      deviceId: "dev-1",
    });
  });

  it("returns a failure result on non-ok response", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: "unauthorized" }),
    }) as unknown as typeof fetch;

    const provider = new AndroidGatewaySms({
      url: "https://api.sms-gate.app/3rdparty/v1/messages",
      username: "u",
      password: "p",
      fetchImpl,
    });

    const result = await provider.send({ to: "+21626337185", body: "Test" });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("unauthorized");
  });

  it("returns a failure result on network error", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("boom")) as unknown as typeof fetch;
    const provider = new AndroidGatewaySms({
      url: "https://api.sms-gate.app/3rdparty/v1/messages",
      username: "u",
      password: "p",
      fetchImpl,
    });
    const result = await provider.send({ to: "+21626337185", body: "Test" });
    expect(result).toEqual({ ok: false, error: "boom" });
  });
});
