import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifySupabaseHookSignature } from "@/lib/auth/hook-verify";

function makeHeaders(secret: string, payload: string) {
  const id = "msg_1";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const raw = secret.startsWith("v1,whsec_") ? secret.slice("v1,whsec_".length) : secret;
  const key = Buffer.from(raw, "base64");
  const sig = crypto.createHmac("sha256", key).update(`${id}.${timestamp}.${payload}`).digest("base64");
  return new Headers({
    "webhook-id": id,
    "webhook-timestamp": timestamp,
    "webhook-signature": `v1,${sig}`,
  });
}

describe("verifySupabaseHookSignature", () => {
  it("accepts a valid signature", () => {
    const secret = "v1,whsec_" + Buffer.from("supersecret").toString("base64");
    const payload = JSON.stringify({ user: { phone: "+21626337185" }, sms: { otp: "123456" } });
    const headers = makeHeaders(secret, payload);
    expect(verifySupabaseHookSignature({ payload, headers, secret })).toBe(true);
  });

  it("rejects bad signature", () => {
    const secret = "v1,whsec_" + Buffer.from("supersecret").toString("base64");
    const payload = "{}";
    const headers = makeHeaders(secret, payload);
    expect(verifySupabaseHookSignature({ payload: "{ }", headers, secret })).toBe(false);
  });
});
