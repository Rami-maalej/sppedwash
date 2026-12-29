import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { createClient } from "@/lib/supabase/server";
import { computeSlots, todayInTunis, type OpeningHours } from "@/lib/booking/slots";
import { ArrowRight, Calendar, Clock } from "@/components/icons";
import { BookingForm, CancelBookingButton, type SlotView } from "./booking-forms";

async function BookContent({
  locale,
  searchParams,
}: {
  locale: "fr" | "ar";
  searchParams: Promise<{ service?: string; date?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { getCustomerIdFromCookie } = await import("@/lib/checkin");
  const cookieId = user?.id ?? (await getCustomerIdFromCookie());
  if (!cookieId) redirect(`/${locale}/login?next=/${locale}/book`);
  const userId = cookieId;
  const dict = await getDictionary(locale);
  const { createAdminClient } = await import("@/lib/supabase/admin");
  const admin = createAdminClient();

  const { data: services } = await supabase
    .from("services")
    .select("id,name_fr,name_ar,price_tnd,duration_min")
    .eq("active", true)
    .order("price_tnd");
  const { data: settings } = await supabase
    .from("shop_settings")
    .select("opening_hours,closed_days,wash_bays")
    .eq("id", 1)
    .maybeSingle();

  const slugPrice: Record<string, number> = { exterior: 30, interior: 35, complete: 60, detailing: 150 };
  const resolvedServiceId =
    sp.service && (services ?? []).some((s) => s.id === sp.service)
      ? sp.service
      : (services ?? []).find((s) => Number(s.price_tnd) === slugPrice[sp.service ?? ""])?.id ??
        services?.[0]?.id ??
        "";
  const serviceId = resolvedServiceId;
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

  const slotViews: SlotView[] = slots.map((slot) => ({
    startsAt: slot.startsAt,
    available: slot.available,
    time: new Date(slot.startsAt).toLocaleTimeString("fr-TN", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Tunis",
    }),
  }));

  const { data: myBookings } = await admin
    .from("bookings")
    .select("id,starts_at,status,services(name_fr,name_ar)")
    .eq("customer_id", userId)
    .in("status", ["pending", "confirmed"])
    .order("starts_at", { ascending: true })
    .limit(10);

  const statusLabels: Record<string, string> = {
    pending: dict.booking.statusPending,
    confirmed: dict.booking.statusConfirmed,
    in_progress: dict.booking.statusInProgress,
    done: dict.booking.statusDone,
    cancelled: dict.booking.statusCancelled,
    no_show: dict.booking.statusNoShow,
  };
  const statusStyles: Record<string, string> = {
    pending: "border-amber-600/25 bg-amber-50 text-amber-800",
    confirmed: "border-accent/25 bg-accent-soft text-accent",
  };
  const serviceName = (s: { name_fr?: string; name_ar?: string } | null | undefined) =>
    locale === "ar" ? s?.name_ar : s?.name_fr;

  return (
    <div className="bg-paper pb-16">
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div
          className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div className="shell relative py-9 sm:py-12">
          <p className="eyebrow text-blue-300">{dict.booking.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl uppercase leading-[0.98] sm:text-5xl">
            {dict.booking.title}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">{dict.booking.subtitle}</p>
        </div>
      </section>

      <div className="shell relative z-10 -mt-5 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="space-y-6">
          <section className="rounded-ui border border-ink/15 bg-white p-5 shadow-[0_12px_34px_-24px_rgba(10,10,11,0.35)] sm:p-7">
            <form className="grid gap-4 sm:grid-cols-2" method="GET">
              <div>
                <label htmlFor="service" className="mb-2 block text-sm font-semibold text-ink">
                  {dict.booking.service}
                </label>
                <select id="service" name="service" defaultValue={serviceId} className="field">
                  {(services ?? []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {serviceName(s)} — {s.price_tnd} {dict.services.currency}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-muted">{dict.booking.serviceHelp}</p>
              </div>
              <div>
                <label htmlFor="date" className="mb-2 block text-sm font-semibold text-ink">
                  {dict.booking.date}
                </label>
                <input id="date" type="date" name="date" defaultValue={date} className="field" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className="btn btn-dark w-full sm:w-auto">
                  <Calendar size={17} />
                  {dict.booking.seeSlots}
                </button>
              </div>
            </form>

            {service ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-ui border border-line bg-paper px-4 py-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                    {dict.booking.service}
                  </p>
                  <p className="mt-1 font-bold text-ink">{serviceName(service)}</p>
                </div>
                <div className="flex items-center gap-5 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Clock size={15} className="text-accent" />
                    <span className="tnum">{service.duration_min} {dict.services.min}</span>
                  </span>
                  <span className="text-lg font-extrabold text-ink">
                    <span className="tnum">{service.price_tnd} {dict.services.currency}</span>
                  </span>
                </div>
              </div>
            ) : null}

            <div className="mt-6 border-t border-line pt-6">
              <BookingForm
                locale={locale}
                serviceId={service?.id ?? ""}
                slots={slotViews}
                labels={{
                  slots: dict.booking.slots,
                  noSlots: dict.booking.noSlots,
                  noSlotsHelp: dict.booking.noSlotsHelp,
                  available: dict.booking.available,
                  full: dict.booking.full,
                }}
                confirmLabel={dict.booking.confirm}
              />
              <p className="mt-4 text-xs leading-5 text-muted">{dict.booking.confirmNote}</p>
            </div>
          </section>
        </div>

        <aside className="rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-ink">{dict.booking.myBookings}</h2>
          {(myBookings ?? []).length === 0 ? (
            <div className="mt-4 rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-6 text-center">
              <p className="font-semibold text-ink">{dict.booking.noBookings}</p>
              <p className="mt-1 text-sm text-muted">{dict.booking.noBookingsBody}</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {(myBookings ?? []).map((b) => {
                const svc = Array.isArray(b.services) ? b.services[0] : b.services;
                return (
                  <li key={b.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">
                          {serviceName(svc as { name_fr?: string; name_ar?: string } | null)}
                        </p>
                        <p className="mt-1 text-xs text-muted tnum" dir="ltr">
                          {new Date(b.starts_at).toLocaleString(locale === "ar" ? "ar-TN" : "fr-TN", {
                            weekday: "short",
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "Africa/Tunis",
                          })}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-[3px] border px-2 py-0.5 text-[11px] font-bold ${
                          statusStyles[b.status] ?? "border-ink/15 bg-paper text-muted"
                        }`}
                      >
                        {statusLabels[b.status] ?? b.status}
                      </span>
                    </div>
                    <div className="mt-3">
                      <CancelBookingButton locale={locale} bookingId={b.id} label={dict.booking.cancel} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            href={`/${locale}/dashboard`}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink"
          >
            {dict.dashboard.title}
            <ArrowRight size={15} />
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string; date?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense
      fallback={
        <div className="shell py-12">
          <div className="h-32 animate-pulse rounded-ui bg-ink/10" />
          <div className="mt-6 h-80 animate-pulse rounded-ui bg-ink/5" />
        </div>
      }
    >
      <BookContent locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}
