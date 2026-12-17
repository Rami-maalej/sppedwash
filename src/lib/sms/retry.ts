import type { SmsProvider, SmsSendResult } from "./types";

export const MAX_SMS_ATTEMPTS = 3;
export const SMS_BACKOFF_MS = [500, 1500, 4500] as const;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendWithRetry(
  provider: SmsProvider,
  to: string,
  body: string,
  sleepFn: (ms: number) => Promise<void> = defaultSleep,
): Promise<SmsSendResult & { attempts: number }> {
  let last: SmsSendResult = { ok: false, error: "not_sent" };
  for (let attempt = 1; attempt <= MAX_SMS_ATTEMPTS; attempt++) {
    last = await provider.send({ to, body });
    if (last.ok) return { ...last, attempts: attempt };
    if (attempt < MAX_SMS_ATTEMPTS) {
      await sleepFn(SMS_BACKOFF_MS[attempt - 1] ?? 1500);
    }
  }
  return { ...last, attempts: MAX_SMS_ATTEMPTS };
}
