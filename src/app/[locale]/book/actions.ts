"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { enqueueAndSendSms } from "@/lib/sms/service";
import { renderSmsTemplate } from "@/lib/sms/templates";

async function getAuthedUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) return user.id;
  return await getCustomerIdFromCookie();
}

export type ActionState = { ok: boolean; message: string };

const createSchema = z.object({
  locale: z.enum(["fr", "ar"]),
  serviceId: z.string().uuid(),
  startsAt: z.string().min(1),
});

export async function createBookingAction(_prev: ActionState | FormData, maybeFormData?: FormData): Promise<ActionState> {
  const formData = maybeFormData ?? (_prev as FormData);
  const parsed = createSchema.safeParse({
    locale: formData.get("locale"),
    serviceId: formData.get("serviceId"),
    startsAt: formData.get("startsAt"),
  });
  if (!parsed.success) return { ok: false, message: "Invalid booking data" };

  const userId = await getAuthedUserId();
  if (!userId) redirect(`/${parsed.data.locale}/login`);
  const admin = createAdminClient();

  const { data: service } = await admin.from("services").select("duration_min, active").eq("id", parsed.data.serviceId).maybeSingle();
  if (!service?.active) return { ok: false, message: "Service unavailable" };

  const startsAt = new Date(parsed.data.startsAt);
  if (Number.isNaN(startsAt.getTime()) || startsAt < new Date()) {
    return { ok: false, message: parsed.data.locale === "fr" ? "Créneau invalide." : "موعد غير صالح." };
  }
  const endsAt = new Date(startsAt.getTime() + service.duration_min * 60_000);

  const { error } = await admin.from("bookings").insert({
    customer_id: userId,
    vehicle_id: null,
    service_id: parsed.data.serviceId,
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString(),
    status: "pending",
  });

  if (error) {
    const msg = error.message.includes("slot_full")
      ? (parsed.data.locale === "fr" ? "Ce créneau vient d'être pris." : "هذا الموعد لم يعد متاحا.")
      : error.message.includes("active booking limit")
      ? (parsed.data.locale === "fr" ? "Vous avez déjà trop de réservations actives." : "لديك عدة حجوزات نشطة.")
      : error.message;
    return { ok: false, message: msg };
  }

  revalidatePath(`/${parsed.data.locale}/book`);
  return { ok: true, message: parsed.data.locale === "fr" ? "Réservation envoyée." : "تم إرسال الحجز." };
}

export async function cancelBookingAction(_prev: ActionState | FormData, maybeFormData?: FormData): Promise<ActionState> {
  const formData = maybeFormData ?? (_prev as FormData);
  const locale = (String(formData.get("locale") ?? "fr") as "fr" | "ar");
  const bookingId = String(formData.get("bookingId") ?? "");
  const userId = await getAuthedUserId();
  if (!userId) redirect(`/${locale}/login`);
  const admin = createAdminClient();

  const { data: booking } = await admin.from("bookings").select("customer_id, starts_at, status").eq("id", bookingId).maybeSingle();
  if (!booking || booking.customer_id !== userId) return { ok: false, message: "Not allowed" };
  if (["cancelled","done","no_show"].includes(booking.status)) return { ok: false, message: "Cannot cancel" };
  if (new Date() > new Date(new Date(booking.starts_at).getTime() - 2 * 60 * 60 * 1000)) {
    return { ok: false, message: locale === "fr" ? "Trop tard pour annuler (2h avant)." : "فات الأوان للإلغاء (قبل ساعتين)." };
  }

  const { error } = await admin.from("bookings").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", bookingId);
  if (error) return { ok: false, message: error.message };
  revalidatePath(`/${locale}/book`);
  return { ok: true, message: locale === "fr" ? "Réservation annulée." : "تم إلغاء الحجز." };
}

export async function staffConfirmBookingAction(_prev: ActionState | FormData, maybeFormData?: FormData): Promise<ActionState> {
  const formData = maybeFormData ?? (_prev as FormData);
  const locale = (String(formData.get("locale") ?? "fr") as "fr" | "ar");
  const bookingId = String(formData.get("bookingId") ?? "");
  const status = String(formData.get("status") ?? "confirmed");
  const userId = await getAuthedUserId();
  if (!userId) redirect(`/${locale}/login`);

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (profile?.role !== "admin" && profile?.role !== "staff") return { ok: false, message: "Unauthorized" };

  const { error } = await admin.rpc("staff_set_booking_status", { p_booking_id: bookingId, p_status: status });
  if (error) return { ok: false, message: error.message };

  if (status === "confirmed") {
    const { data: booking } = await admin.from("bookings").select("customer_id, starts_at").eq("id", bookingId).maybeSingle();
    if (booking?.customer_id) {
      const { data: customer } = await admin.from("profiles").select("phone, locale").eq("id", booking.customer_id).maybeSingle();
      if (customer?.phone) {
        const starts = new Date(booking.starts_at);
        const date = starts.toLocaleDateString("fr-TN", { timeZone: "Africa/Tunis" });
        const time = starts.toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" });
        const msgLocale = (customer.locale === "ar" ? "ar" : "fr") as "fr" | "ar";
        await enqueueAndSendSms({
          to: customer.phone,
          body: renderSmsTemplate("bookingConfirmed", msgLocale, { date, time }),
          type: "booking_confirmed",
          dedupeKey: `sms:booking_confirmed:${bookingId}`,
          customerId: booking.customer_id,
        });
      }
    }
  }

  revalidatePath(`/${locale}/admin/staff`);
  return { ok: true, message: status === "confirmed" ? "Confirmed" : "Updated" };
}


export async function createBookingFormAction(formData: FormData): Promise<void> {
  await createBookingAction({ ok: false, message: "" }, formData);
}

export async function cancelBookingFormAction(formData: FormData): Promise<void> {
  await cancelBookingAction({ ok: false, message: "" }, formData);
}
