import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type ScanResult = {
  isFree: boolean;
  counterAfter: number;
  washId: string | null;
};

/**
 * Record a wash from a QR scan at the shop.
 * Mirrors the loyalty rule used by complete_wash(): 5 paid washes,
 * the 6th is free and the cycle restarts at 0.
 */
export async function recordScanWash(customerId: string): Promise<ScanResult> {
  const admin = createAdminClient();

  // Make sure the customer has a loyalty card.
  let { data: card } = await admin
    .from("customer_cards")
    .select("paid_washes_in_cycle")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (!card) {
    await admin.from("customer_cards").upsert({ customer_id: customerId }, { onConflict: "customer_id" });
    card = { paid_washes_in_cycle: 0 };
  }

  const current = card.paid_washes_in_cycle ?? 0;
  const isFree = current >= 5;
  const counterAfter = isFree ? 0 : current + 1;

  const { data: service } = await admin
    .from("services")
    .select("id")
    .eq("active", true)
    .order("price_tnd", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!service) throw new Error("No active service configured");

  const { data: wash, error: washError } = await admin
    .from("washes")
    .insert({
      customer_id: customerId,
      booking_id: null,
      service_id: service.id,
      staff_id: customerId,
      is_free: isFree,
      idempotency_key: `qr_scan:${customerId}:${crypto.randomUUID()}`,
    })
    .select("id")
    .maybeSingle();

  if (washError) throw new Error(washError.message);

  const { error: cardError } = await admin
    .from("customer_cards")
    .update({ paid_washes_in_cycle: counterAfter, updated_at: new Date().toISOString() })
    .eq("customer_id", customerId);

  if (cardError) throw new Error(cardError.message);

  return { isFree, counterAfter, washId: wash?.id ?? null };
}
