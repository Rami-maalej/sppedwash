import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSmsProvider } from "./provider";
import { sendWithRetry } from "./retry";
import type { SmsProvider } from "./types";

export type SmsMessageType =
  | "verification_code"
  | "booking_confirmed"
  | "car_ready"
  | "free_wash_earned"
  | "test";

export type EnqueueSmsInput = {
  to: string;
  body: string;
  type: SmsMessageType;
  dedupeKey: string;
  customerId?: string | null;
};

export type SmsQueueResult = {
  ok: boolean;
  skipped?: boolean;
  messageId?: string;
  gatewayId?: string;
  error?: string;
};

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function enqueueAndSendSms(
  input: EnqueueSmsInput,
  deps?: { provider?: SmsProvider; admin?: ReturnType<typeof createAdminClient>; sleepFn?: (ms: number) => Promise<void> },
): Promise<SmsQueueResult> {
  const admin = deps?.admin ?? createAdminClient();

  const { data: existing, error: existingError } = await admin
    .from("sms_messages")
    .select("id, status, gateway_id")
    .eq("dedupe_key", input.dedupeKey)
    .maybeSingle();

  if (existingError) {
    return { ok: false, error: existingError.message };
  }

  if (existing) {
    return {
      ok: true,
      skipped: true,
      messageId: existing.id,
      gatewayId: existing.gateway_id ?? undefined,
    };
  }

  const { data: row, error: insertError } = await admin
    .from("sms_messages")
    .insert({
      customer_id: input.customerId ?? null,
      type: input.type,
      body: input.body,
      status: "pending",
      attempts: 0,
      dedupe_key: input.dedupeKey,
    })
    .select("id")
    .single();

  if (insertError || !row) {
    // Unique race: treat as deduped no-op.
    if (insertError?.code === "23505") {
      return { ok: true, skipped: true };
    }
    return { ok: false, error: insertError?.message ?? "insert_failed" };
  }

  try {
    await admin.from("sms_messages").update({ status: "sending", last_attempt_at: new Date().toISOString() }).eq("id", row.id);

    const provider = deps?.provider ?? createSmsProvider();
    const result = await sendWithRetry(provider, input.to, input.body, deps?.sleepFn ?? defaultSleep);

    if (result.ok) {
      await admin
        .from("sms_messages")
        .update({
          status: "sent",
          gateway_id: result.gatewayId ?? null,
          attempts: result.attempts,
          error: null,
        })
        .eq("id", row.id);
      return { ok: true, messageId: row.id, gatewayId: result.gatewayId };
    }

    await admin
      .from("sms_messages")
      .update({
        status: "failed",
        attempts: result.attempts,
        error: result.error ?? "send_failed",
        gateway_id: result.gatewayId ?? null,
      })
      .eq("id", row.id);

    return { ok: false, messageId: row.id, error: result.error ?? "send_failed" };
  } catch (error) {
    // Never throw to caller flow (wash/booking must not be cancelled).
    const message = error instanceof Error ? error.message : "unexpected_error";
    await admin
      .from("sms_messages")
      .update({ status: "failed", error: message })
      .eq("id", row.id);
    return { ok: false, messageId: row.id, error: message };
  }
}

export async function markSmsDeliveredByGatewayId(gatewayId: string): Promise<void> {
  const admin = createAdminClient();
  // "delivered" requires migration 20261214121000_phase3_sms.sql; fall back to "sent".
  const { error } = await admin
    .from("sms_messages")
    .update({ status: "delivered", delivered_at: new Date().toISOString() })
    .eq("gateway_id", gatewayId);
  if (error) {
    await admin.from("sms_messages").update({ status: "sent" }).eq("gateway_id", gatewayId);
  }
}

export async function markSmsFailedByGatewayId(gatewayId: string, reason?: string): Promise<void> {
  const admin = createAdminClient();
  await admin
    .from("sms_messages")
    .update({ status: "failed", error: reason ?? "delivery_failed" })
    .eq("gateway_id", gatewayId);
}
