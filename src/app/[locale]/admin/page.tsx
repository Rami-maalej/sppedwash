import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/dictionaries";
import { requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminNav } from "@/components/admin-nav";

function dayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

async function AdminHomeContent({ locale }: { locale: "fr" | "ar" }) {
  const { profile } = await requireRole(locale, ["admin"]);
  const admin = createAdminClient();
  const { start, end } = dayRange();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [
    { count: customersCount },
    { data: todayBookings },
    { data: pendingBookings },
    { data: washes },
    { data: profiles },
    { data: services },
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    admin
      .from("bookings")
      .select("id,status,starts_at,services(name_fr,name_ar),profiles(full_name,phone)")
      .gte("starts_at", start.toISOString())
      .lt("starts_at", end.toISOString())
      .order("starts_at", { ascending: true }),
    admin.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("washes").select("id,is_free,created_at,voided_at,service_id").gte("created_at", since.toISOString()),
    admin.from("profiles").select("id,full_name,phone,role,created_at").order("created_at", { ascending: false }).limit(8),
    admin.from("services").select("id,price_tnd").eq("active", true),
  ]);

  const valid = (washes ?? []).filter((w) => !w.voided_at);
  const priceById = new Map((services ?? []).map((s) => [s.id, Number(s.price_tnd)]));
  const revenue = valid.filter((w) => !w.is_free).reduce((sum, w) => sum + (priceById.get(w.service_id) ?? 0), 0);

  const t = {
    title: locale === "ar" ? "لوحة الإدارة" : "Espace admin",
    hello: locale === "ar" ? "مرحبا" : "Bonjour",
    customers: locale === "ar" ? "العملاء" : "Clients",
    today: locale === "ar" ? "حجوزات اليوم" : "Réservations aujourd'hui",
    pending: locale === "ar" ? "قيد الانتظار" : "En attente",
    washes: locale === "ar" ? "غسلات (30 يوم)" : "Lavages (30j)",
    revenue: locale === "ar" ? "الإيرادات (30 يوم)" : "Revenus (30j)",
    todayList: locale === "ar" ? "حجوزات اليوم" : "Réservations du jour",
    none: locale === "ar" ? "لا توجد حجوزات اليوم." : "Aucune réservation aujourd'hui.",
    recentCustomers: locale === "ar" ? "آخر العملاء" : "Derniers clients",
    phone: locale === "ar" ? "الهاتف" : "Téléphone",
    status: locale === "ar" ? "الحالة" : "Statut",
    time: locale === "ar" ? "الوقت" : "Heure",
    service: locale === "ar" ? "الخدمة" : "Service",
    manage: locale === "ar" ? "إدارة الخدمات والإعدادات" : "Gérer services, horaires & staff",
    openStaff: locale === "ar" ? "فتح مساحة الموظفين" : "Ouvrir l'espace staff",
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">SpeedWash</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">{t.title}</h1>
      <p className="mt-2 text-sm text-neutral-700">{t.hello} {profile?.full_name || profile?.phone || ""}</p>
      <AdminNav locale={locale} active="home" />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">{t.customers}</div><div className="mt-2 text-2xl font-semibold text-black">{customersCount ?? 0}</div></div>
        <div className="border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">{t.today}</div><div className="mt-2 text-2xl font-semibold text-black">{(todayBookings ?? []).length}</div></div>
        <div className="border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">{t.pending}</div><div className="mt-2 text-2xl font-semibold text-black">{pendingBookings?.length ?? 0}</div></div>
        <div className="border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">{t.washes}</div><div className="mt-2 text-2xl font-semibold text-black">{valid.length}</div></div>
        <div className="border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">{t.revenue}</div><div className="mt-2 text-2xl font-semibold text-black">{revenue.toFixed(2)} TND</div></div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href={`/${locale}/admin/dashboard`} className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">{t.manage}</Link>
        <Link href={`/${locale}/admin/staff`} className="inline-flex min-h-11 items-center justify-center border border-black/20 bg-white px-5 py-3 text-sm font-semibold text-black hover:border-blue-700 hover:text-blue-700">{t.openStaff}</Link>
      </div>

      <div className="mt-8 border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">{t.todayList}</h2>
        {(todayBookings ?? []).length === 0 ? (
          <p className="mt-4 text-sm text-neutral-600">{t.none}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm" dir="ltr">
              <thead className="text-xs uppercase tracking-wide text-neutral-500">
                <tr><th className="py-2 pr-4">{t.time}</th><th className="py-2 pr-4">{t.customers}</th><th className="py-2 pr-4">{t.service}</th><th className="py-2">{t.status}</th></tr>
              </thead>
              <tbody>
                {(todayBookings ?? []).map((b) => {
                  const svc = Array.isArray(b.services) ? b.services[0] : b.services;
                  const cust = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
                  const s = svc as { name_fr?: string; name_ar?: string } | null;
                  const c = cust as { full_name?: string; phone?: string } | null;
                  return (
                    <tr key={b.id} className="border-t border-black/10">
                      <td className="py-3 pr-4 text-black">{new Date(b.starts_at).toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" })}</td>
                      <td className="py-3 pr-4 text-black">{c?.full_name || c?.phone || "—"}<div className="text-xs text-neutral-500">{c?.phone}</div></td>
                      <td className="py-3 pr-4 text-black">{locale === "ar" ? s?.name_ar : s?.name_fr}</td>
                      <td className="py-3"><span className="border border-black/20 px-2 py-0.5 text-xs">{b.status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-8 border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">{t.recentCustomers}</h2>
        <ul className="mt-4 divide-y divide-black/10">
          {(profiles ?? []).map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="text-black">{p.full_name || "—"} <span className="text-neutral-500" dir="ltr">{p.phone ?? ""}</span></span>
              <span className="text-xs text-neutral-600">{p.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default async function AdminHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10 text-sm text-neutral-600">...</div>}>
      <AdminHomeContent locale={locale} />
    </Suspense>
  );
}
