import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { StaffPanel } from "./staff-panel";
import { LiveBookings } from "./live-bookings";
import { AdminNav } from "@/components/admin-nav";

async function StaffContent({ locale }: { locale: "fr" | "ar" }) {
  await requireRole(locale, ["staff", "admin"]);
  const dict = await getDictionary(locale);
  const supabase = createAdminClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const { data: bookings } = await supabase
    .from("bookings")
    .select("id,status,starts_at,customer_id,service_id")
    .gte("starts_at", today.toISOString())
    .lt("starts_at", tomorrow.toISOString())
    .order("starts_at", { ascending: true });
  return (
    <div className="bg-paper pb-16">
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="shell relative py-8 sm:py-10">
          <p className="eyebrow text-blue-300">SpeedWash · {dict.admin.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl uppercase leading-none sm:text-5xl">{dict.staff.title}</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">{dict.staff.searchPlaceholder}</p>
        </div>
      </section>

      <div className="shell relative z-10 -mt-5">
        <div className="rounded-ui border border-line bg-white p-2 shadow-[0_12px_34px_-24px_rgba(10,10,11,0.35)]">
          <AdminNav locale={locale} active="staff" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <section className="rounded-ui border border-line bg-white p-5 sm:p-7">
            <StaffPanel locale={locale} dict={dict} />
          </section>
          <LiveBookings
            locale={locale}
            initial={(bookings ?? []) as { id: string; status: string; starts_at: string; customer_id: string; service_id: string }[]}
          />
        </div>
      </div>
    </div>
  );
}

export default async function AdminStaffPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense
      fallback={
        <div className="shell py-12">
          <div className="h-32 animate-pulse rounded-ui bg-ink/10" />
          <div className="mt-6 h-64 animate-pulse rounded-ui bg-ink/5" />
        </div>
      }
    >
      <StaffContent locale={locale} />
    </Suspense>
  );
}
