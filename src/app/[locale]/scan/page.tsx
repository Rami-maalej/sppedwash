import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/lib/i18n/dictionaries";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { recordScanWash } from "@/lib/scan";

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

  const t = {
    success: isFree
      ? (locale === "ar" ? "غسلة مجانية! 🎉" : "Lavage offert ! 🎉")
      : (locale === "ar" ? "تمت إضافة الغسلة" : "Lavage ajouté à votre carte"),
    desc: isFree
      ? (locale === "ar"
          ? "لقد استفدت من غسلتك السادسة المجانية. تبدأ بطاقتك من جديد."
          : "Votre 6e lavage est offert. Votre carte repart de zéro.")
      : (locale === "ar"
          ? "شكراً لزيارتك. تم احتساب هذه الغسلة في بطاقة الولاء."
          : "Merci de votre visite. Ce lavage a été ajouté à votre carte de fidélité."),
    loyalty: locale === "ar" ? "بطاقة الولاء" : "Carte fidélité",
    paid: locale === "ar" ? "غسلات مدفوعة" : "lavages payés",
    free: locale === "ar" ? "هدية" : "OFFERT",
    dashboard: locale === "ar" ? "حسابي" : "Mon espace",
    home: locale === "ar" ? "الصفحة الرئيسية" : "Retour à l'accueil",
    scanAgain: locale === "ar" ? "مسح مرة أخرى" : "Scanner à nouveau",
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">SpeedWash</p>

      <div className={`mt-6 border p-6 sm:p-8 ${isFree ? "border-blue-700 bg-blue-700 text-white" : "border-black/15 bg-white"}`}>
        <p className="text-sm font-medium">{locale === "ar" ? "مرحبا" : "Bonjour"} {profile.full_name || profile.phone}</p>
        <h1 className={`mt-2 text-2xl font-semibold tracking-tight sm:text-3xl ${isFree ? "text-white" : "text-black"}`}>
          {t.success}
        </h1>
        <p className={`mt-3 text-sm leading-7 ${isFree ? "text-blue-50" : "text-neutral-700"}`}>{t.desc}</p>
      </div>

      <div className="mt-6 border border-black bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{t.loyalty}</p>
            <p className="mt-3 text-4xl font-semibold text-black">{count}<span className="text-xl text-neutral-600"> / 5</span></p>
            <p className="mt-2 text-sm text-neutral-700">{t.paid}</p>
          </div>
          <p className="text-end text-sm font-medium text-black">
            {locale === "ar" ? "الغسلة السادسة مجانية" : "La 6e est offerte"}
          </p>
        </div>
        <div className="mt-6 grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => {
            const filled = i < count;
            const sixth = i === 5;
            return (
              <div
                key={i}
                className={`flex aspect-square items-center justify-center border text-sm font-semibold ${
                  filled ? "border-blue-700 bg-blue-700 text-white" : "border-black/20 bg-white text-neutral-600"
                }`}
              >
                {sixth ? t.free : i + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href={`/${locale}/dashboard`}
          className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          {t.dashboard}
        </Link>
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 items-center justify-center border border-black/20 px-5 py-3 text-sm font-semibold text-black hover:border-blue-700 hover:text-blue-700"
        >
          {t.home}
        </Link>
      </div>
      <p className="mt-4 text-center text-xs text-neutral-500">{t.scanAgain}</p>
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
    <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-12 text-sm text-neutral-600">...</div>}>
      <ScanContent locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}
