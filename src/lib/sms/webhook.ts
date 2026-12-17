import crypto from "node:crypto";

export function verifySmsGateSignature(options: {
  secret: string;
  rawBody: string;
  timestamp: string | null;
  signature: string | null;
}): boolean {
  const { secret, rawBody, timestamp, signature } = options;
  if (!timestamp || !signature) return false;
  const message = rawBody + timestamp;
  const expected = crypto.createHmac("sha256", secret).update(message).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export type SmsGateWebhookEvent = {
  event?: string;
  id?: string;
  deviceId?: string;
  webhookId?: string;
  payload?: {
    messageId?: string;
    reason?: string;
    [key: string]: unknown;
  };
};
