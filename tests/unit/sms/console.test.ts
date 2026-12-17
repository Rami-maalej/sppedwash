import { describe, expect, it, vi } from "vitest";
import { ConsoleSms } from "@/lib/sms/console";

describe("ConsoleSms", () => {
  it("records sent messages and returns ok", async () => {
    const provider = new ConsoleSms();
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const result = await provider.send({ to: "+21626337185", body: "Hello" });
    expect(result.ok).toBe(true);
    expect(result.gatewayId).toMatch(/^console-/);
    expect(provider.sent).toEqual([{ to: "+21626337185", body: "Hello" }]);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
