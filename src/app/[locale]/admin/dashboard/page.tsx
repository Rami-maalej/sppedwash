import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { resendSmsAction } from "./actions";
import { AdminNav } from "@/components/admin-nav";
import { ServiceForm, SettingsForm, StaffRoleForm } from "./admin-forms";

const smsStyles: Record<string, string> = {
  sent: "border-emerald-700/20 bg-emerald-50 text-emerald-800",
  delivered: "border-emerald-700/20 bg-emerald-50 text-emerald-800",
  failed: "border-red-700/20 bg-red-50 text-red-800",
  pending: "border-amber-600/25 bg-amber-50 text-amber-800",
  queued: "border-amber-600/25 bg-amber-50 text-amber-800",
};

async function DashboardContent({ locale }: { locale: "fr" | "ar" }) {
  await requireRole(locale, ["admin"]);
  const dict = await getDictionary(locale);
  const a = dict.admin;
  const admin = createAdminClient();

  const since = new Date();
  since.setDate(since.getDate() - 30);
  const [
    { data: services },
    { data: settings },
    { data: sms },
    { data: staff },
    { data: washes },
    { data: servicePrices },
  ] = await Promise.all([
    admin.from("services").select("id,name_fr,name_ar,price_tnd,duration_min,active").order("price_tnd"),
    admin.from("shop_settings").select("opening_hours,closed_days,wash_bays").eq("id", 1).maybeSingle(),
    admin.from("sms_messages").select("id,type,status,body,error,created_at,attempts").order("created_at", { ascending: false }).limit(30),
    admin.from("profiles").select("id,full_name,phone,role").in("role", ["staff", "admin"]).order("role"),
    admin.from("washes").select("id,is_free,created_at,voided_at,customer_id,service_id").gte("created_at", since.toISOString()),
    admin.from("services").select("id,price_tnd"),
  ]);
  const validWashes = (washes ?? []).filter((w) => !w.voided_at);
  const washesByDay = new Map<string, number>();
  for (const w of validWashes) {
    const day = w.created_at.slice(0, 10);
    washesByDay.set(day, (washesByDay.get(day) ?? 0) + 1);
  }
  const priceById = new Map((servicePrices ?? []).map((s) => [s.id, Number(s.price_tnd)]));
  const revenue = validWashes.filter((w) => !w.is_free).reduce((sum, w) => sum + (priceById.get(w.service_id) ?? 0), 0);
  const freeWashes = validWashes.filter((w) => w.is_free).length;
  const customerWashCounts = new Map<string, number>();
  for (const w of validWashes) customerWashCounts.set(w.customer_id, (customerWashCounts.get(w.customer_id) ?? 0) + 1);
  const returning = Array.from(customerWashCounts.values()).filter((n) => n > 1).length;
  const dayRows = Array.from(washesByDay.entries()).sort((x, y) => x[0].localeCompare(y[0])).slice(-14);
  const maxDay = Math.max(1, ...dayRows.map(([, n]) => n));
  const opening = settings?.opening_hours as Record<string, { open: string; close: string } | null> | null;

  const stats = [
    { label: a.washes30, value: String(validWashes.length) },
    { label: a.revenue30, value: `${revenue.toFixed(0)} ${dict.services.currency}` },
    { label: a.freeWashes30, value: String(freeWashes) },
    { label: a.returning30, value: String(returning) },
  ];

  return (
    <div className="bg-paper pb-16">
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="shell relative py-8 sm:py-10">
          <p className="eyebrow text-blue-300">SpeedWash · {a.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl uppercase leading-none sm:text-5xl">{a.dashboardTitle}</h1>
        </div>
      </section>

      <div className="shell relative z-10 -mt-5">
        <div className="rounded-ui border border-line bg-white p-2 shadow-[0_12px_34px_-24px_rgba(10,10,11,0.35)]">
          <AdminNav locale={locale} active="dashboard" />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-ui border border-line bg-white p-5">
              <p className="text-xs font-semibold text-muted">{s.label}</p>
              <p className="mt-2 text-2xl font-extrabold tabular-nums tracking-tight text-ink">{s.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{a.washesChart}</h2>
            <Link
              href={`/${locale}/admin/dashboard/export`}
              className="btn btn-outline btn-sm !min-h-9"
            >
              {a.exportCsv}
            </Link>
          </div>
          {dayRows.length === 0 ? (
            <p className="mt-4 rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-6 text-center text-sm text-muted">—</p>
          ) : (
            <ul className="mt-5 space-y-2.5 text-sm">
              {dayRows.map(([day, n]) => (
                <li key={day} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-xs font-medium text-muted tnum" dir="ltr">{day}</span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-paper">
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(6, (n / maxDay) * 100)}%` }}
                    />
                  </span>
                  <span className="w-7 shrink-0 text-end text-xs font-bold text-ink tnum">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{a.servicesPrices}</h2>
          <div className="mt-4 space-y-3">
            {(services ?? []).map((s) => (
              <ServiceForm
                key={s.id}
                locale={locale}
                service={{
                  id: s.id,
                  name: locale === "ar" ? s.name_ar : s.name_fr,
                  price_tnd: Number(s.price_tnd),
                  duration_min: Number(s.duration_min),
                  active: Boolean(s.active),
                }}
                labels={{ price: a.price, duration: a.duration, active: a.active, save: a.save }}
              />
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{a.hoursSettings}</h2>
          <SettingsForm
            locale={locale}
            defaults={{
              open: opening?.monday?.open ?? "08:00",
              close: opening?.monday?.close ?? "18:00",
              closedDays: (settings?.closed_days ?? []).join(","),
              washBays: String(settings?.wash_bays ?? 1),
            }}
            labels={{
              open: a.open,
              close: a.close,
              closedDays: a.closedDays,
              washBays: a.washBays,
              save: a.saveSettings,
            }}
          />
        </section>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{a.staff}</h2>
          {(staff ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-muted">—</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {(staff ?? []).map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm">
                  <span className="font-semibold text-ink">{p.full_name || p.phone}</span>
                  <span className="text-xs text-muted" dir="ltr">{p.phone} · {p.role}</span>
                </li>
              ))}
            </ul>
          )}
          <StaffRoleForm locale={locale} labels={{ phone: a.rolePhone, setRole: a.setRole }} />
        </section>

        <section className="mt-6 rounded-ui border border-line bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{a.smsLog}</h2>
          {(sms ?? []).length === 0 ? (
            <p className="mt-4 rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-6 text-center text-sm text-muted">—</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {(sms ?? []).map((m) => (
                <li key={m.id} className="rounded-ui border border-line bg-paper p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-ink">{m.type}</span>
                    <span className={`rounded-[3px] border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${smsStyles[m.status] ?? "border-ink/15 bg-white text-muted"}`}>
                      {m.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs text-muted tnum" dir="ltr">
                    {m.created_at} · {m.attempts} {a.attempts}
                  </div>
                  <p className="mt-2.5 leading-6 text-ink">{m.body}</p>
                  {m.error ? <p className="mt-1.5 text-xs font-medium text-red-700" dir="ltr">{m.error}</p> : null}
                  {m.status === "failed" ? (
                    <form action={resendSmsAction} className="mt-3">
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" className="btn btn-outline btn-sm !min-h-9">
                        {a.resend}
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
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
      <DashboardContent locale={locale} />
    </Suspense>
  );
}
