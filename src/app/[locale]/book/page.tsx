import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { createClient } from "@/lib/supabase/server";
import { computeSlots, todayInTunis, type OpeningHours } from "@/lib/booking/slots";
import { createBookingFormAction, cancelBookingFormAction } from "./actions";

async function BookContent({ locale, searchParams }: { locale: "fr" | "ar"; searchParams: Promise<{ service?: string; date?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { getCustomerIdFromCookie } = await import("@/lib/checkin");
  const cookieId = user?.id ?? await getCustomerIdFromCookie();
  if (!cookieId) redirect(`/${locale}/login`);
  const userId = cookieId;
  const dict = await getDictionary(locale);
  const { createAdminClient } = await import("@/lib/supabase/admin");
  const admin = createAdminClient();

  const { data: services } = await supabase.from("services").select("id,name_fr,name_ar,price_tnd,duration_min").eq("active", true).order("price_tnd");
  const { data: settings } = await supabase.from("shop_settings").select("opening_hours,closed_days,wash_bays").eq("id", 1).maybeSingle();

  const serviceId = sp.service || services?.[0]?.id || "";
  const date = sp.date || todayInTunis();
  const service = services?.find((s) => s.id === serviceId) ?? services?.[0];
  const duration = service?.duration_min ?? 30;

  const dayStart = new Date(`${date}T00:00:00+01:00`).toISOString();
  const dayEnd = new Date(`${date}T23:59:59+01:00`).toISOString();
  const { data: existing } = await admin
    .from("bookings")
    .select("starts_at,ends_at,status")
    .gte("starts_at", dayStart)
    .lte("starts_at", dayEnd)
    .not("status", "in", "(cancelled,no_show)");

  const slots = computeSlots({
    date,
    durationMin: duration,
    washBays: settings?.wash_bays ?? 1,
    openingHours: (settings?.opening_hours as OpeningHours) ?? {},
    closedDays: (settings?.closed_days as string[]) ?? [],
    existing: (existing ?? []).map((b) => ({ starts_at: b.starts_at, ends_at: b.ends_at })),
  });

  const { data: myBookings } = await admin
    .from("bookings")
    .select("id,starts_at,status,services(name_fr,name_ar)")
    .eq("customer_id", userId)
    .in("status", ["pending", "confirmed"])
    .order("starts_at", { ascending: true })
    .limit(10);

  const t = {
    slots: locale === "fr" ? "Créneaux disponibles" : "المواعيد المتاحة",
    noSlots: locale === "fr" ? "Aucun créneau ce jour." : "لا مواعيد هذا اليوم.",
    available: locale === "fr" ? "Disponible" : "متاح",
    full: locale === "fr" ? "Complet" : "ممتلئ",
    confirm: locale === "fr" ? "Confirmer la réservation" : "تأكيد الحجز",
    myBookings: locale === "fr" ? "Mes réservations" : "حجوزاتي",
    cancel: locale === "fr" ? "Annuler" : "إلغاء",
    seeSlots: locale === "fr" ? "Voir les créneaux" : "عرض المواعيد",
    date: locale === "fr" ? "Date" : "التاريخ",
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">SpeedWash</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">{dict.booking.title}</h1>
      <p className="mt-3 text-sm leading-7 text-neutral-700">{dict.booking.subtitle}</p>

      <form className="mt-8 space-y-4 border border-black/15 bg-white p-6" method="GET">
        <div>
          <label className="block text-sm font-medium text-black">Service</label>
          <select name="service" defaultValue={serviceId} className="mt-2 w-full border border-black/20 px-4 py-3 text-sm">
            {(services ?? []).map((s) => (
              <option key={s.id} value={s.id}>{locale === "ar" ? s.name_ar : s.name_fr} — {s.price_tnd} TND</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-black">{t.date}</label>
          <input type="date" name="date" defaultValue={date} className="mt-2 w-full border border-black/20 px-4 py-3 text-sm" />
        </div>
        <button type="submit" className="inline-flex min-h-11 items-center justify-center border border-black px-5 py-3 text-sm font-semibold text-black hover:border-blue-700 hover:text-blue-700">{t.seeSlots}</button>
      </form>

      <div className="mt-8 border border-black/15 bg-white p-6">
        <form action={createBookingFormAction} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="serviceId" value={service?.id ?? ""} />
          <div>
            <h3 className="text-sm font-semibold text-black">{t.slots}</h3>
            {slots.length === 0 ? <p className="mt-3 text-sm text-neutral-600">{t.noSlots}</p> : (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {slots.map((slot) => (
                  <label key={slot.startsAt} className={`flex items-center gap-3 border px-4 py-3 text-sm ${slot.available ? "border-black/15 bg-white hover:bg-blue-50" : "border-black/10 bg-white text-neutral-400"}`}>
                    <input type="radio" name="startsAt" value={slot.startsAt} disabled={!slot.available} required />
                    <span dir="ltr">{new Date(slot.startsAt).toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" })}</span>
                    <span className="text-xs">{slot.available ? t.available : t.full}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <button type="submit" className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">{t.confirm}</button>
        </form>
      </div>

      <div className="mt-8 border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">{t.myBookings}</h2>
        <ul className="mt-4 space-y-3">
          {(myBookings ?? []).length === 0 ? <li className="text-sm text-neutral-600">—</li> : (myBookings ?? []).map((b) => {
            const svc = Array.isArray(b.services) ? b.services[0] : b.services;
            return (
              <li key={b.id} className="border border-black/15 px-4 py-3 text-sm">
                <div className="font-medium text-black">{locale === "ar" ? (svc as {name_ar?:string} | null)?.name_ar : (svc as {name_fr?:string} | null)?.name_fr}</div>
                <div className="mt-1 text-xs text-neutral-600" dir="ltr">{new Date(b.starts_at).toLocaleString("fr-TN", { timeZone: "Africa/Tunis" })} · {b.status}</div>
                <form action={cancelBookingFormAction} className="mt-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="bookingId" value={b.id} />
                  <button type="submit" className="text-xs font-semibold text-blue-700 underline">{t.cancel}</button>
                </form>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default async function BookPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ service?: string; date?: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-10 text-sm text-neutral-600">...</div>}>
      <BookContent locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}
