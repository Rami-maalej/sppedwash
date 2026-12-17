export type SmsSendInput = {
  to: string;
  body: string;
};

export type SmsSendResult = {
  ok: boolean;
  gatewayId?: string;
  error?: string;
  raw?: unknown;
};

export interface SmsProvider {
  readonly name: "console" | "android_gateway";
  send(input: SmsSendInput): Promise<SmsSendResult>;
}
