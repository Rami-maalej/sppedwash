import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { requireUser } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { logoutAction } from "./actions";
import { LoyaltySlots } from "@/components/ui/loyalty-slots";
import { ArrowRight, Calendar, LogOut, Phone, User } from "@/components/icons";

const statusStyles: Record<string, string> = {
  pending: "border-amber-600/25 bg-amber-50 text-amber-800",
  confirmed: "border-accent/25 bg-accent-soft text-accent",
  in_progress: "border-accent/25 bg-accent-soft text-accent",
  done: "border-emerald-700/20 bg-emerald-50 text-emerald-800",
  cancelled: "border-ink/15 bg-paper text-muted",
  no_show: "border-red-700/20 bg-red-50 text-red-800",
};

async function DashboardContent({ locale }: { locale: "fr" | "ar" }) {
  const dict = await getDictionary(locale);
  const { profile } = await requireUser(locale);
  const admin = createAdminClient();

  const [{ data: card }, { data: bookings }] = await Promise.all([
    admin.from("customer_cards").select("paid_washes_in_cycle").eq("customer_id", profile?.id ?? "").maybeSingle(),
    admin
      .from("bookings")
      .select("id,starts_at,status,services(name_fr,name_ar)")
      .eq("customer_id", profile?.id ?? "")
      .in("status", ["pending", "confirmed", "in_progress"])
      .order("starts_at", { ascending: true })
      .limit(5),
  ]);
  const count = card?.paid_washes_in_cycle ?? 0;
  const remaining = Math.max(0, 5 - count);
  const freeReady = count >= 5;

  const t = {
    loyalty: dict.dashboard.loyalty,
    washes: dict.dashboard.washesPaid,
    free: dict.dashboard.freeWashShort,
    book: dict.dashboard.bookCta,
    myBookings: dict.dashboard.myBookings,
    none: dict.dashboard.noBookings,
    noneBody: dict.dashboard.noBookingsBody,
    accountInfo: dict.dashboard.accountInfo,
    member: dict.dashboard.memberCard,
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "pending": return dict.dashboard.statusPending;
      case "confirmed": return dict.dashboard.statusConfirmed;
      case "in_progress": return dict.dashboard.statusInProgress;
      case "done": return dict.dashboard.statusDone;
      case "cancelled": return dict.dashboard.statusCancelled;
      case "no_show": return dict.dashboard.statusNoShow;
      default: return status;
    }
  };

  return (
    <div className="bg-paper pb-20">
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div
          className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div className="shell relative flex flex-col gap-6 py-9 sm:flex-row sm:items-end sm:justify-between sm:py-12">
          <div>
            <p className="eyebrow text-blue-300">{dict.dashboard.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl uppercase leading-none sm:text-5xl">
              {dict.dashboard.welcome} <bdi>{profile?.full_name || profile?.phone || ""}</bdi>
            </h1>
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-white/60" dir="ltr">
              <Phone size={15} className="text-blue-300" />
              {profile?.phone ?? "—"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href={`/${locale}/book`} className="btn btn-primary btn-sm !min-h-11">
              <Calendar size={16} />
              {t.book}
            </Link>
            {profile?.role === "admin" || profile?.role === "staff" ? (
              <Link
                href={profile.role === "admin" ? `/${locale}/admin` : `/${locale}/admin/staff`}
                className="btn btn-outline-light btn-sm !min-h-11"
              >
                {profile.role === "admin" ? dict.dashboard.adminLink : dict.dashboard.staffLink}
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <div className="shell relative z-10 -mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Loyalty card */}
        <section className="rounded-ui border border-ink/15 bg-white p-5 shadow-[0_10px_30px_-18px_rgba(10,10,11,0.3)] sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">{t.member}</p>
              <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">{t.loyalty}</h2>
            </div>
            <p className="text-end text-3xl font-extrabold tabular-nums tracking-tight text-ink sm:text-4xl">
              {count}
              <span className="text-lg font-semibold text-muted"> / 5</span>
            </p>
          </div>
          <p className="mt-1 text-sm text-muted">{t.washes}</p>

          <LoyaltySlots count={count} freeLabel={dict.dashboard.freeWash} className="mt-6" />

          <div
            className={`mt-6 rounded-ui border px-4 py-3.5 text-sm ${
              freeReady
                ? "border-accent/25 bg-accent-soft text-accent"
                : "border-line bg-paper text-muted"
            }`}
          >
            {freeReady ? (
              <>
                <p className="font-bold text-ink">{dict.dashboard.freeReadyTitle}</p>
                <p className="mt-1 leading-6 text-muted">{dict.dashboard.freeReadyBody}</p>
              </>
            ) : (
              <p className="font-medium text-ink">
                {dict.dashboard.nextFree.replace("{n}", String(remaining))}
              </p>
            )}
          </div>
          <p className="mt-3 text-xs leading-5 text-muted">{dict.dashboard.scanHint}</p>
        </section>

        {/* Account */}
        <section className="flex flex-col justify-between gap-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-muted">{t.accountInfo}</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <Phone size={15} className="text-accent" />
                  {dict.dashboard.phone}
                </dt>
                <dd className="font-semibold text-ink" dir="ltr">{profile?.phone ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <User size={15} className="text-accent" />
                  {dict.dashboard.role}
                </dt>
                <dd className="font-semibold capitalize text-ink">{profile?.role ?? "customer"}</dd>
              </div>
            </dl>
          </div>
          <form action={logoutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className="btn btn-outline w-full !min-h-11">
              <LogOut size={16} />
              {dict.dashboard.logout}
            </button>
          </form>
        </section>

        {/* Bookings */}
        <section className="rounded-ui border border-line bg-white p-5 sm:p-7 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-ink">{t.myBookings}</h2>
            <Link href={`/${locale}/book`} className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-ink">
              {t.book}
              <ArrowRight size={15} />
            </Link>
          </div>

          {(bookings ?? []).length === 0 ? (
            <div className="mt-5 flex flex-col items-start gap-4 rounded-ui border border-dashed border-ink/20 bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-ink">{t.none}</p>
                <p className="mt-1 text-sm text-muted">{t.noneBody}</p>
              </div>
              <Link href={`/${locale}/book`} className="btn btn-primary btn-sm shrink-0">
                <Calendar size={16} />
                {t.book}
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {(bookings ?? []).map((b) => {
                const svc = Array.isArray(b.services) ? b.services[0] : b.services;
                const name = locale === "ar"
                  ? (svc as { name_ar?: string } | null)?.name_ar
                  : (svc as { name_fr?: string } | null)?.name_fr;
                return (
                  <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ui bg-accent-soft text-accent">
                        <Calendar size={18} />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{name ?? "—"}</p>
                        <p className="mt-0.5 text-xs text-muted tnum" dir="ltr">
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
                    </div>
                    <span
                      className={`rounded-[3px] border px-2.5 py-1 text-[11px] font-bold ${
                        statusStyles[b.status] ?? "border-ink/15 bg-paper text-muted"
                      }`}
                    >
                      {statusLabel(b.status)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense
      fallback={
        <div className="shell py-12">
          <div className="h-36 animate-pulse rounded-ui bg-ink/10" />
          <div className="mt-6 h-64 animate-pulse rounded-ui bg-ink/5" />
        </div>
      }
    >
      <DashboardContent locale={locale} />
    </Suspense>
  );
}
