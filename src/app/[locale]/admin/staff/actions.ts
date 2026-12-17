"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { enqueueAndSendSms } from "@/lib/sms/service";
import { renderSmsTemplate } from "@/lib/sms/templates";

export type ActionState = { ok: boolean; message: string };

export type BookingInfo = {
  id: string;
  status: string;
  service_name: string;
  starts_at: string;
  ends_at: string;
};

export type SearchResult = {
  ok: boolean;
  message: string;
  customer?: {
    id: string;
    full_name: string;
    phone: string;
    count: number;
    bookings: BookingInfo[];
  };
};

async function getUserOrRedirect(locale: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) return { id: user.id };
  const { getCustomerIdFromCookie } = await import("@/lib/checkin");
  const id = await getCustomerIdFromCookie();
  if (!id) redirect(`/${locale}/login`);
  return { id };
}

async function getUserRole(userId: string): Promise<string | undefined> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return data?.role as string | undefined;
}

async function getStaffUserId(locale: string): Promise<string> {
  const user = await getUserOrRedirect(locale);
  const role = await getUserRole(user.id);
  if (role !== "staff" && role !== "admin") redirect(`/${locale}/dashboard`);
  return user.id;
}

async function getAdminUserId(locale: string): Promise<string> {
  const user = await getUserOrRedirect(locale);
  const role = await getUserRole(user.id);
  if (role !== "admin") redirect(`/${locale}/dashboard`);
  return user.id;
}

export async function searchCustomerAction(_prev: SearchResult, formData: FormData): Promise<SearchResult> {
  const q = String(formData.get("q") ?? "").trim();
  if (!q) return { ok: false, message: "Enter a phone or plate" };

  const supabase = await createClient();

  // Search by phone first.
  let customerId: string | null = null;
  const { data: byPhone } = await supabase
    .from("profiles")
    .select("id")
    .eq("phone", q)
    .maybeSingle();
  if (byPhone) {
    customerId = byPhone.id;
  }

  // Otherwise search by plate.
  if (!customerId) {
    const { data: byPlate } = await supabase
      .from("vehicles")
      .select("customer_id")
      .eq("plate", q)
      .maybeSingle();
    if (byPlate) customerId = byPlate.customer_id;
  }

  if (!customerId) return { ok: false, message: "notFound" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone")
    .eq("id", customerId)
    .maybeSingle();
  if (!profile) return { ok: false, message: "notFound" };

  const { data: card } = await supabase
    .from("customer_cards")
    .select("paid_washes_in_cycle")
    .eq("customer_id", customerId)
    .maybeSingle();

  // Today's bookings.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, status, service_id, starts_at, ends_at")
    .eq("customer_id", customerId)
    .gte("starts_at", today.toISOString())
    .lt("starts_at", tomorrow.toISOString())
    .order("starts_at", { ascending: true });

  const serviceIds = (bookings ?? []).map((b) => b.service_id).filter(Boolean) as string[];
  const serviceNames = new Map<string, string>();
  if (serviceIds.length > 0) {
    const { data: services } = await supabase
      .from("services")
      .select("id, name_fr")
      .in("id", serviceIds);
    for (const s of services ?? []) serviceNames.set(s.id, s.name_fr);
  }

  const bookingsInfo: BookingInfo[] = (bookings ?? []).map((b) => ({
    id: b.id,
    status: b.status,
    service_name: serviceNames.get(b.service_id) ?? "-",
    starts_at: b.starts_at,
    ends_at: b.ends_at,
  }));

  return {
    ok: true,
    message: "found",
    customer: {
      id: profile.id,
      full_name: profile.full_name,
      phone: profile.phone,
      count: card?.paid_washes_in_cycle ?? 0,
      bookings: bookingsInfo,
    },
  };
}

export async function startWashAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const locale = (String(formData.get("locale") ?? "fr") as "fr" | "ar");
  const bookingId = String(formData.get("bookingId") ?? "");
  if (!bookingId) return { ok: false, message: "bookingId required" };

  await getStaffUserId(locale);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .update({ status: "in_progress" })
    .eq("id", bookingId)
    .select()
    .single();

  if (error || !data) return { ok: false, message: "Booking not found" };

  revalidatePath(`/${locale}/admin/staff`);
  return { ok: true, message: "Wash started" };
}

export async function finishWashAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const locale = (String(formData.get("locale") ?? "fr") as "fr" | "ar");
  const bookingId = String(formData.get("bookingId") ?? "");
  if (!bookingId) return { ok: false, message: "bookingId required" };

  const userId = await getStaffUserId(locale);

  const supabase = await createClient();
  const { data: booking, error } = await supabase
    .from("bookings")
    .select("id, customer_id")
    .eq("id", bookingId)
    .maybeSingle();
  if (error || !booking) return { ok: false, message: "Booking not found" };

  const admin = createAdminClient();
  const idempotencyKey = `wash:${booking.id}`;

  const { data: result, error: rpcError } = await admin.rpc("complete_wash", {
    p_staff_id: userId,
    p_customer_id: booking.customer_id,
    p_booking_id: booking.id,
    p_idempotency_key: idempotencyKey,
  });

  if (rpcError) return { ok: false, message: rpcError.message };
  if (!result) return { ok: false, message: "complete_wash returned no result" };

  if (result.skipped) {
    revalidatePath(`/${locale}/admin/staff`);
    return { ok: true, message: "Wash already recorded (idempotent)" };
  }

  // Send SMS: "car ready" always; plus "free wash earned" for a free wash or the 5th paid wash.
  const { data: profile } = await admin
    .from("profiles")
    .select("phone")
    .eq("id", booking.customer_id)
    .maybeSingle();
  if (profile?.phone) {
    await enqueueAndSendSms({
      to: profile.phone,
      body: renderSmsTemplate("carReady", locale, {}),
      type: "car_ready",
      dedupeKey: `sms:car_ready:${booking.id}`,
      customerId: booking.customer_id,
    });

    // "free wash earned" when the 5th paid wash is recorded (next one is free).
    if (!result.is_free && result.counter_after === 5) {
      await enqueueAndSendSms({
        to: profile.phone,
        body: renderSmsTemplate("freeWashEarned", locale, {}),
        type: "free_wash_earned",
        dedupeKey: `sms:free_wash_earned:${booking.id}`,
        customerId: booking.customer_id,
      });
    }
  }

  revalidatePath(`/${locale}/admin/staff`);
  return { ok: true, message: "Wash finished" };
}

export async function voidWashAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const locale = String(formData.get("locale") ?? "fr");
  const washId = String(formData.get("washId") ?? "");
  if (!washId) return { ok: false, message: "washId required" };

  await getAdminUserId(locale);

  const admin = createAdminClient();
  const { error } = await admin.rpc("void_wash", { p_wash_id: washId });
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/${locale}/admin/staff`);
  return { ok: true, message: "Wash voided" };
}
