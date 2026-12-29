import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { recordScanWash } from "@/lib/scan";
import { LoyaltySlots } from "@/components/ui/loyalty-slots";
import { ArrowRight, Check, Sparkle } from "@/components/icons";

async function ScanContent({
  locale,
  searchParams,
}: {
  locale: "fr" | "ar";
  searchParams: Promise<{ done?: string; free?: string }>;
}) {
  const sp = await searchParams;
  const customerId = await getCustomerIdFromCookie();
  if (!customerId) redirect(`/${locale}/login?next=/${locale}/scan`);

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, full_name, phone")
    .eq("id", customerId)
    .maybeSingle();
  if (!profile) redirect(`/${locale}/login?next=/${locale}/scan`);

  let isFree = sp.free === "1";

  if (!sp.done) {
    const result = await recordScanWash(customerId);
    redirect(`/${locale}/scan?done=1${result.isFree ? "&free=1" : ""}`);
  }

  const { data: card } = await admin
    .from("customer_cards")
    .select("paid_washes_in_cycle")
    .eq("customer_id", customerId)
    .maybeSingle();
  const count = card?.paid_washes_in_cycle ?? 0;
  isFree = isFree || false;
  const dict = await getDictionary(locale);
  const t = dict.scan;

  return (
    <div className="bg-paper">
      <div className="shell max-w-2xl py-8 sm:py-12">
        <div
          className={`on-dark relative overflow-hidden rounded-ui p-6 text-white sm:p-9 ${
            isFree ? "bg-accent" : "bg-ink"
          }`}
        >
          <div
            className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full bg-white/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="eyebrow text-white/70">{t.eyebrow}</p>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-white/70">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                <Check size={14} />
              </span>
              {t.greeting} {profile.full_name || profile.phone}
            </p>
            <h1 className="mt-3 flex flex-wrap items-center gap-3 font-display text-4xl uppercase leading-[0.98] sm:text-5xl">
              {isFree ? t.successFree : t.successNormal}
              {isFree ? <Sparkle size={30} className="text-white" /> : null}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/75">
              {isFree ? t.descFree : t.descNormal}
            </p>
          </div>
        </div>

        <section className="mt-5 rounded-ui border border-ink/15 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(10,10,11,0.3)] sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">{t.loyalty}</p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums tracking-tight text-ink">
                {count}
                <span className="text-lg font-semibold text-muted"> / 5</span>
              </p>
              <p className="mt-1 text-sm text-muted">{t.paid}</p>
            </div>
            <span className="rounded-[3px] border border-accent/25 bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent">
              {t.offer}
            </span>
          </div>
          <LoyaltySlots count={count} freeLabel={t.free} className="mt-6" />
        </section>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link href={`/${locale}/dashboard`} className="btn btn-primary">
            {t.dashboard}
            <ArrowRight size={17} />
          </Link>
          <Link href={`/${locale}`} className="btn btn-outline">
            {t.home}
          </Link>
        </div>
        <p className="mt-4 text-center text-xs text-muted">{t.scanAgain}</p>
      </div>
    </div>
  );
}

export default async function ScanPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ done?: string; free?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense
      fallback={
        <div className="shell max-w-2xl py-12">
          <div className="h-52 animate-pulse rounded-ui bg-ink/10" />
        </div>
      }
    >
      <ScanContent locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}
