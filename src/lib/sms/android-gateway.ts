import type { SmsProvider, SmsSendInput, SmsSendResult } from "./types";

export type AndroidGatewayConfig = {
  url: string;
  username: string;
  password: string;
  deviceId?: string;
  fetchImpl?: typeof fetch;
};

type GatewayResponse = {
  id?: string;
  state?: string;
  message?: string;
  error?: string;
};

export class AndroidGatewaySms implements SmsProvider {
  readonly name = "android_gateway" as const;
  private readonly url: string;
  private readonly username: string;
  private readonly password: string;
  private readonly deviceId?: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: AndroidGatewayConfig) {
    this.url = config.url;
    this.username = config.username;
    this.password = config.password;
    this.deviceId = config.deviceId;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async send(input: SmsSendInput): Promise<SmsSendResult> {
    const auth = Buffer.from(`${this.username}:${this.password}`).toString("base64");
    const payload: Record<string, unknown> = {
      textMessage: { text: input.body },
      phoneNumbers: [input.to],
    };
    if (this.deviceId) payload.deviceId = this.deviceId;

    let response: Response;
    try {
      response = await this.fetchImpl(this.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "network_error" };
    }

    let data: GatewayResponse | undefined;
    try {
      data = (await response.json()) as GatewayResponse;
    } catch {
      // some gateways may return empty/non-json on error
    }

    if (!response.ok) {
      return {
        ok: false,
        error: data?.message ?? data?.error ?? `http_${response.status}`,
        raw: data,
      };
    }

    return { ok: true, gatewayId: data?.id, raw: data };
  }
}
