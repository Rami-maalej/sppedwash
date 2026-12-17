import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { requireUser } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { logoutAction } from "./actions";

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

  const t = {
    loyalty: locale === "ar" ? "بطاقة الولاء" : "Carte fidélité",
    washes: locale === "ar" ? "غسلات مدفوعة" : "lavages payés",
    free: locale === "ar" ? "الغسلة السادسة مجانية" : "La 6e est offerte",
    book: locale === "ar" ? "احجز غسلة" : "Réserver un lavage",
    myBookings: locale === "ar" ? "حجوزاتي" : "Mes réservations",
    none: locale === "ar" ? "لا يوجد حجز" : "Aucune réservation",
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">SpeedWash</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">{dict.dashboard.title}</h1>
      <p className="mt-2 text-sm text-neutral-700">{dict.dashboard.welcome} {profile?.full_name || profile?.phone || ""}</p>

      <div className="mt-8 border border-black bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{t.loyalty}</p>
            <p className="mt-3 text-4xl font-semibold text-black">{count}<span className="text-xl text-neutral-600"> / 5</span></p>
            <p className="mt-2 text-sm text-neutral-700">{t.washes}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-black">{t.free}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => {
            const filled = i < count;
            const isFree = i === 5;
            return (
              <div key={i} className={`flex aspect-square items-center justify-center border text-sm font-semibold ${filled ? "border-blue-700 bg-blue-700 text-white" : "border-black/20 bg-white text-neutral-600"}`}>
                {isFree ? (locale === "ar" ? "هدية" : "OFFERT") : i + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href={`/${locale}/book`} className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">
          {t.book}
        </Link>
        {profile?.role === "admin" || profile?.role === "staff" ? (
          <Link href={profile.role === "admin" ? `/${locale}/admin` : `/${locale}/admin/staff`} className="inline-flex min-h-11 items-center justify-center border border-blue-700 px-5 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
            {profile.role === "admin" ? dict.dashboard.adminLink : dict.dashboard.staffLink}
          </Link>
        ) : null}
        <form action={logoutAction}>
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center border border-black/20 px-5 py-3 text-sm font-semibold text-black hover:border-blue-700 hover:text-blue-700">
            {dict.dashboard.logout}
          </button>
        </form>
      </div>

      <div className="mt-8 border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">{t.myBookings}</h2>
        <ul className="mt-4 space-y-3">
          {(bookings ?? []).length === 0 ? <li className="text-sm text-neutral-600">{t.none}</li> : (bookings ?? []).map((b) => {
            const svc = Array.isArray(b.services) ? b.services[0] : b.services;
            return (
              <li key={b.id} className="border border-black/15 px-4 py-3 text-sm">
                <div className="font-medium text-black">{locale === "ar" ? (svc as {name_ar?:string} | null)?.name_ar : (svc as {name_fr?:string} | null)?.name_fr}</div>
                <div className="mt-1 text-xs text-neutral-600" dir="ltr">{new Date(b.starts_at).toLocaleString("fr-TN", { timeZone: "Africa/Tunis" })} · {b.status}</div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6 border border-black/15 bg-white p-6">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-600">{dict.dashboard.phone}</dt>
            <dd className="font-medium text-black" dir="ltr">{profile?.phone ?? "—"}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-10 text-sm text-neutral-600">...</div>}>
      <DashboardContent locale={locale} />
    </Suspense>
  );
}
