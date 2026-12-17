"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/auth/guards";
import { enqueueAndSendSms } from "@/lib/sms/service";

export type ActionState = { ok: boolean; message: string };

async function assertAdmin(locale: string) {
  await requireRole(locale, ["admin"]);
}

export async function updateServiceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const locale = String(formData.get("locale") ?? "fr");
  await assertAdmin(locale);
  const id = String(formData.get("id") ?? "");
  const price = Number(formData.get("price_tnd"));
  const duration = Number(formData.get("duration_min"));
  const active = formData.get("active") === "on";
  const admin = createAdminClient();
  const { error } = await admin.from("services").update({ price_tnd: price, duration_min: duration, active }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath(`/${locale}/admin/dashboard`);
  return { ok: true, message: "Service updated" };
}

export async function updateSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const locale = String(formData.get("locale") ?? "fr");
  await assertAdmin(locale);
  const washBays = Math.max(1, Number(formData.get("wash_bays") || 1));
  const closedDays = String(formData.get("closed_days") ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const open = String(formData.get("open") ?? "08:00");
  const close = String(formData.get("close") ?? "18:00");
  const openingHours = {
    monday: { open, close }, tuesday: { open, close }, wednesday: { open, close },
    thursday: { open, close }, friday: { open, close }, saturday: { open, close: "16:00" }, sunday: null,
  };
  const admin = createAdminClient();
  const { error } = await admin.from("shop_settings").upsert({ id: 1, wash_bays: washBays, closed_days: closedDays, opening_hours: openingHours, loyalty_threshold: 5 });
  if (error) return { ok: false, message: error.message };
  revalidatePath(`/${locale}/admin/dashboard`);
  return { ok: true, message: "Settings updated" };
}

export async function setStaffRoleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const locale = String(formData.get("locale") ?? "fr");
  await assertAdmin(locale);
  const phone = String(formData.get("phone") ?? "").trim();
  const role = String(formData.get("role") ?? "staff");
  if (!["customer", "staff", "admin"].includes(role)) return { ok: false, message: "Invalid role" };
  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("id").eq("phone", phone).maybeSingle();
  if (!profile) return { ok: false, message: "User not found" };
  const { error } = await admin.from("profiles").update({ role }).eq("id", profile.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath(`/${locale}/admin/dashboard`);
  return { ok: true, message: `Role set to ${role}` };
}

export async function resendSmsAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "fr");
  await assertAdmin(locale);
  const id = String(formData.get("id") ?? "");
  const admin = createAdminClient();
  const { data: msg } = await admin.from("sms_messages").select("id,customer_id,type,body,dedupe_key").eq("id", id).maybeSingle();
  if (!msg) return;
  // resend by creating a new dedupe key
  const { data: profile } = msg.customer_id ? await admin.from("profiles").select("phone").eq("id", msg.customer_id).maybeSingle() : { data: null as { phone: string } | null };
  if (!profile?.phone) return;
  await enqueueAndSendSms({
    to: profile.phone,
    body: msg.body,
    type: (msg.type as "test" | "verification_code" | "booking_confirmed" | "car_ready" | "free_wash_earned") ?? "test",
    dedupeKey: `${msg.dedupe_key}:resend:${Date.now()}`,
    customerId: msg.customer_id,
  });
  revalidatePath(`/${locale}/admin/dashboard`);
}
