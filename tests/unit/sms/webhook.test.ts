import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifySmsGateSignature } from "@/lib/sms/webhook";

describe("verifySmsGateSignature", () => {
  it("accepts a valid signature", () => {
    const secret = "secret";
    const rawBody = JSON.stringify({ event: "sms:delivered", payload: { messageId: "m1" } });
    const timestamp = "1710000000";
    const signature = crypto.createHmac("sha256", secret).update(rawBody + timestamp).digest("hex");
    expect(verifySmsGateSignature({ secret, rawBody, timestamp, signature })).toBe(true);
  });

  it("rejects invalid signature", () => {
    expect(
      verifySmsGateSignature({
        secret: "secret",
        rawBody: "{}",
        timestamp: "1710000000",
        signature: "bad",
      }),
    ).toBe(false);
  });

  it("rejects missing headers", () => {
    expect(verifySmsGateSignature({ secret: "secret", rawBody: "{}", timestamp: null, signature: null })).toBe(false);
  });
});
