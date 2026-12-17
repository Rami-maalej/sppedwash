import crypto from "node:crypto";

export type VerifyHookOptions = {
  payload: string;
  headers: Headers;
  secret: string; // may include v1,whsec_ prefix
  toleranceSeconds?: number;
};

function decodeSecret(secret: string): Buffer {
  const raw = secret.startsWith("v1,whsec_") ? secret.slice("v1,whsec_".length) : secret;
  // Standard webhooks secrets are base64.
  const buf = Buffer.from(raw, "base64");
  // If it didn't decode meaningfully, fall back to raw bytes.
  if (buf.length === 0) return Buffer.from(raw, "utf8");
  return buf;
}

export function verifySupabaseHookSignature({
  payload,
  headers,
  secret,
  toleranceSeconds = 300,
}: VerifyHookOptions): boolean {
  const msgId = headers.get("webhook-id");
  const msgTimestamp = headers.get("webhook-timestamp");
  const msgSignature = headers.get("webhook-signature");
  if (!msgId || !msgTimestamp || !msgSignature) return false;

  const now = Math.floor(Date.now() / 1000);
  const ts = Number(msgTimestamp);
  if (!Number.isFinite(ts)) return false;
  if (Math.abs(now - ts) > toleranceSeconds) return false;

  const signedContent = `${msgId}.${msgTimestamp}.${payload}`;
  const key = decodeSecret(secret);
  const expected = crypto.createHmac("sha256", key).update(signedContent).digest("base64");

  const candidates = msgSignature.split(" ").map((part) => part.split(",", 2)[1]).filter(Boolean);
  for (const candidate of candidates) {
    const a = Buffer.from(expected);
    const b = Buffer.from(candidate);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  }
  return false;
}
