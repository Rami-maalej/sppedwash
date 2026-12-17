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
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
  const { data: bookings } = await supabase
    .from("bookings")
    .select("id,status,starts_at,customer_id,service_id")
    .gte("starts_at", today.toISOString())
    .lt("starts_at", tomorrow.toISOString())
    .order("starts_at", { ascending: true });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-neutral-600">SpeedWash</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">{dict.staff.title}</h1>
      <AdminNav locale={locale} active="staff" />
      <p className="mt-3 text-sm leading-7 text-neutral-700">{dict.staff.searchPlaceholder}</p>
      <LiveBookings locale={locale} initial={(bookings ?? []) as {id:string;status:string;starts_at:string;customer_id:string;service_id:string}[]} />
      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <StaffPanel locale={locale} dict={dict} />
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
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-10 text-sm text-neutral-600">...</div>}>
      <StaffContent locale={locale} />
    </Suspense>
  );
}
