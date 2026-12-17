import { NextResponse } from "next/server";
import { getSmsConfig } from "@/lib/env";
import { markSmsDeliveredByGatewayId, markSmsFailedByGatewayId } from "@/lib/sms/service";
import { verifySmsGateSignature, type SmsGateWebhookEvent } from "@/lib/sms/webhook";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const config = getSmsConfig();

  if (config.webhookSecret) {
    const ok = verifySmsGateSignature({
      secret: config.webhookSecret,
      rawBody,
      timestamp: request.headers.get("x-timestamp"),
      signature: request.headers.get("x-signature"),
    });
    if (!ok) {
      return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
    }
  }

  let event: SmsGateWebhookEvent;
  try {
    event = JSON.parse(rawBody) as SmsGateWebhookEvent;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const gatewayId = event.payload?.messageId;
  if (gatewayId && event.event === "sms:delivered") {
    await markSmsDeliveredByGatewayId(gatewayId);
  } else if (gatewayId && event.event === "sms:failed") {
    await markSmsFailedByGatewayId(gatewayId, event.payload?.reason);
  }

  return NextResponse.json({ ok: true });
}
