import type { SmsProvider, SmsSendInput, SmsSendResult } from "./types";

export class ConsoleSms implements SmsProvider {
  readonly name = "console" as const;
  public readonly sent: SmsSendInput[] = [];

  async send(input: SmsSendInput): Promise<SmsSendResult> {
    this.sent.push(input);
    // Intentional: server-side dev visibility only.
    console.info("[sms:console]", JSON.stringify({ to: input.to, body: input.body }));
    return { ok: true, gatewayId: `console-${Date.now()}` };
  }
}
