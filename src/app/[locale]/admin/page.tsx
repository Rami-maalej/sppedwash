import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminNav } from "@/components/admin-nav";
import { ArrowRight } from "@/components/icons";

function dayRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

const statusStyles: Record<string, string> = {
  pending: "border-amber-600/25 bg-amber-50 text-amber-800",
  confirmed: "border-accent/25 bg-accent-soft text-accent",
  in_progress: "border-accent/25 bg-accent-soft text-accent",
  done: "border-emerald-700/20 bg-emerald-50 text-emerald-800",
  cancelled: "border-ink/15 bg-paper text-muted",
  no_show: "border-red-700/20 bg-red-50 text-red-800",
};

async function AdminHomeContent({ locale }: { locale: "fr" | "ar" }) {
  const { profile } = await requireRole(locale, ["admin"]);
  const dict = await getDictionary(locale);
  const a = dict.admin;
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

  const stats = [
    { label: a.customers, value: String(customersCount ?? 0) },
    { label: a.todayBookings, value: String((todayBookings ?? []).length) },
    { label: a.pending, value: String(pendingBookings?.length ?? 0) },
    { label: a.washes30, value: String(valid.length) },
    { label: a.revenue30, value: `${revenue.toFixed(0)} ${dict.services.currency}` },
  ];

  const statusLabel = (status: string) =>
    status === "pending"
      ? dict.booking.statusPending
      : status === "confirmed"
        ? dict.booking.statusConfirmed
        : status === "in_progress"
          ? dict.booking.statusInProgress
          : status === "done"
            ? dict.booking.statusDone
            : status === "cancelled"
              ? dict.booking.statusCancelled
              : status === "no_show"
                ? dict.booking.statusNoShow
                : status;

  return (
    <div className="bg-paper pb-16">
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="shell relative py-8 sm:py-10">
          <p className="eyebrow text-blue-300">{a.eyebrow}</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl uppercase leading-none sm:text-5xl">{a.overviewTitle}</h1>
              <p className="mt-2 text-sm text-white/60">{a.hello} <bdi>{profile?.full_name || profile?.phone || ""}</bdi></p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href={`/${locale}/admin/dashboard`} className="btn btn-primary btn-sm !min-h-11">
                {a.manage}
                <ArrowRight size={16} />
              </Link>
              <Link href={`/${locale}/admin/staff`} className="btn btn-outline-light btn-sm !min-h-11">
                {a.openStaff}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="shell relative z-10 -mt-5">
        <div className="rounded-ui border border-line bg-white p-2 shadow-[0_12px_34px_-24px_rgba(10,10,11,0.35)]">
          <AdminNav locale={locale} active="home" />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} className="rounded-ui border border-line bg-white p-4 sm:p-5">
              <p className="text-xs font-semibold text-muted">{s.label}</p>
              <p className="mt-2 text-2xl font-extrabold tabular-nums tracking-tight text-ink">{s.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-ink">{a.todayList}</h2>
          {(todayBookings ?? []).length === 0 ? (
            <div className="mt-4 rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-6 text-center text-sm text-muted">
              {a.noToday}
            </div>
          ) : (
            <>
              {/* desktop table */}
              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full text-start text-sm">
                  <thead className="text-[11px] uppercase tracking-[0.1em] text-muted">
                    <tr className="border-b border-line">
                      <th className="py-2.5 pe-4 text-start font-semibold">{a.time}</th>
                      <th className="py-2.5 pe-4 text-start font-semibold">{a.customers}</th>
                      <th className="py-2.5 pe-4 text-start font-semibold">{a.service}</th>
                      <th className="py-2.5 text-start font-semibold">{a.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(todayBookings ?? []).map((b) => {
                      const svc = Array.isArray(b.services) ? b.services[0] : b.services;
                      const cust = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
                      const s = svc as { name_fr?: string; name_ar?: string } | null;
                      const c = cust as { full_name?: string; phone?: string } | null;
                      return (
                        <tr key={b.id} className="border-b border-line last:border-b-0">
                          <td className="py-3.5 pe-4 font-semibold text-ink tnum" dir="ltr">
                            {new Date(b.starts_at).toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" })}
                          </td>
                          <td className="py-3.5 pe-4 text-ink">
                            {c?.full_name || c?.phone || "—"}
                            <div className="text-xs text-muted" dir="ltr">{c?.phone}</div>
                          </td>
                          <td className="py-3.5 pe-4 text-ink">{locale === "ar" ? s?.name_ar : s?.name_fr}</td>
                          <td className="py-3.5">
                            <span className={`rounded-[3px] border px-2 py-0.5 text-[11px] font-bold ${statusStyles[b.status] ?? "border-ink/15 bg-paper text-muted"}`}>
                              {statusLabel(b.status)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {/* mobile cards */}
              <ul className="mt-4 space-y-3 md:hidden">
                {(todayBookings ?? []).map((b) => {
                  const svc = Array.isArray(b.services) ? b.services[0] : b.services;
                  const cust = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
                  const s = svc as { name_fr?: string; name_ar?: string } | null;
                  const c = cust as { full_name?: string; phone?: string } | null;
                  return (
                    <li key={b.id} className="rounded-ui border border-line bg-paper p-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold text-ink tnum" dir="ltr">
                          {new Date(b.starts_at).toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" })}
                        </span>
                        <span className={`rounded-[3px] border px-2 py-0.5 text-[11px] font-bold ${statusStyles[b.status] ?? "border-ink/15 bg-white text-muted"}`}>
                          {statusLabel(b.status)}
                        </span>
                      </div>
                      <p className="mt-2 font-semibold text-ink">{c?.full_name || c?.phone || "—"}</p>
                      <p className="text-xs text-muted">{locale === "ar" ? s?.name_ar : s?.name_fr}</p>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-ink">{a.recentCustomers}</h2>
          <ul className="mt-4 divide-y divide-line">
            {(profiles ?? []).map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm">
                <span className="font-semibold text-ink">
                  {p.full_name || "—"}{" "}
                  <span className="ms-1 font-normal text-muted" dir="ltr">{p.phone ?? ""}</span>
                </span>
                <span className="rounded-[3px] border border-ink/15 bg-paper px-2 py-0.5 text-[11px] font-bold capitalize text-muted">
                  {p.role}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default async function AdminHomePage({ params }: { params: Promise<{ locale: string }> }) {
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
      <AdminHomeContent locale={locale} />
    </Suspense>
  );
}
