import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/dictionaries";
import { requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateServiceAction, updateSettingsAction, setStaffRoleAction, resendSmsAction } from "./actions";
import { AdminNav } from "@/components/admin-nav";

async function DashboardContent({ locale }: { locale: "fr" | "ar" }) {
  await requireRole(locale, ["admin"]);
  const admin = createAdminClient();

  const since = new Date(); since.setDate(since.getDate() - 30);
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-neutral-600">SpeedWash</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">Admin dashboard</h1>
      <AdminNav locale={locale} active="dashboard" />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-none border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">Washes (30d)</div><div className="mt-2 text-2xl font-semibold">{validWashes.length}</div></div>
        <div className="rounded-none border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">Revenue (30d)</div><div className="mt-2 text-2xl font-semibold">{revenue.toFixed(2)} TND</div></div>
        <div className="rounded-none border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">Free washes (30d)</div><div className="mt-2 text-2xl font-semibold">{freeWashes}</div></div>
        <div className="rounded-none border border-black/15 bg-white p-5"><div className="text-xs text-neutral-600">Returning customers (30d)</div><div className="mt-2 text-2xl font-semibold">{returning}</div></div>
      </div>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <div className="flex items-center justify-between gap-4"><h2 className="text-sm font-semibold text-black">Washes per day (30d)</h2><Link className="text-sm font-semibold text-black underline" href={`/${locale}/admin/dashboard/export`}>Export CSV</Link></div>
        <ul className="mt-4 space-y-1 text-sm text-black">
          {Array.from(washesByDay.entries()).sort((a,b)=>a[0].localeCompare(b[0])).slice(-14).map(([day, n]) => (
            <li key={day} className="flex justify-between"><span dir="ltr">{day}</span><span>{n}</span></li>
          ))}
          {washesByDay.size === 0 ? <li className="text-neutral-600">—</li> : null}
        </ul>
      </div>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">Services & prices</h2>
        <div className="mt-4 space-y-3">
          {(services ?? []).map((s) => (
            <form key={s.id} action={async (fd) => { "use server"; await updateServiceAction({ok:false,message:""}, fd); }} className="grid gap-2 rounded-none border border-black/15 p-4 sm:grid-cols-5">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={s.id} />
              <div className="sm:col-span-2 text-sm font-medium text-black">{locale === "ar" ? s.name_ar : s.name_fr}</div>
              <input name="price_tnd" defaultValue={String(s.price_tnd)} className="rounded-none border border-black/20 px-3 py-2 text-sm" />
              <input name="duration_min" defaultValue={String(s.duration_min)} className="rounded-none border border-black/20 px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={s.active} /> Active</label>
              <button className="sm:col-span-5 inline-flex min-h-10 items-center justify-center rounded-none bg-black px-4 py-2 text-sm font-semibold text-white">Save</button>
            </form>
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">Hours / closed days / bays</h2>
        <form action={async (fd) => { "use server"; await updateSettingsAction({ok:false,message:""}, fd); }} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="locale" value={locale} />
          <label className="text-sm">Open<input name="open" defaultValue={(settings?.opening_hours as Record<string,{open:string} | null>)?.monday?.open ?? "08:00"} className="mt-1 w-full rounded-none border border-black/20 px-3 py-2" /></label>
          <label className="text-sm">Close<input name="close" defaultValue={(settings?.opening_hours as Record<string,{close:string} | null>)?.monday?.close ?? "18:00"} className="mt-1 w-full rounded-none border border-black/20 px-3 py-2" /></label>
          <label className="text-sm">Closed days (comma)<input name="closed_days" defaultValue={(settings?.closed_days ?? []).join(",")} className="mt-1 w-full rounded-none border border-black/20 px-3 py-2" /></label>
          <label className="text-sm">Wash bays<input name="wash_bays" type="number" min={1} defaultValue={String(settings?.wash_bays ?? 1)} className="mt-1 w-full rounded-none border border-black/20 px-3 py-2" /></label>
          <button className="sm:col-span-2 inline-flex min-h-10 items-center justify-center rounded-none bg-black px-4 py-2 text-sm font-semibold text-white">Save settings</button>
        </form>
      </div>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">Staff</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {(staff ?? []).map((p) => <li key={p.id} className="flex justify-between rounded-none bg-white px-4 py-3"><span>{p.full_name || p.phone}</span><span className="text-neutral-600" dir="ltr">{p.phone} · {p.role}</span></li>)}
          {(staff ?? []).length === 0 ? <li className="text-neutral-600">—</li> : null}
        </ul>
        <form action={async (fd) => { "use server"; await setStaffRoleAction({ok:false,message:""}, fd); }} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input type="hidden" name="locale" value={locale} />
          <input name="phone" placeholder="+216XXXXXXXX" className="rounded-none border border-black/20 px-3 py-2 text-sm" dir="ltr" />
          <select name="role" className="rounded-none border border-black/20 px-3 py-2 text-sm"><option value="staff">staff</option><option value="admin">admin</option><option value="customer">customer</option></select>
          <button className="inline-flex min-h-10 items-center justify-center rounded-none bg-black px-4 py-2 text-sm font-semibold text-white">Set role</button>
        </form>
      </div>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">SMS log</h2>
        <ul className="mt-4 space-y-2">
          {(sms ?? []).map((m) => (
            <li key={m.id} className="rounded-none border border-black/15 px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3"><span className="font-medium">{m.type}</span><span className={`text-xs ${m.status === 'failed' ? 'text-blue-700' : m.status === 'sent' || m.status === 'delivered' ? 'text-blue-700' : 'text-neutral-600'}`}>{m.status}</span></div>
              <div className="mt-1 text-xs text-neutral-600" dir="ltr">{m.created_at} · attempts {m.attempts}</div>
              <div className="mt-2 text-black">{m.body}</div>
              {m.error ? <div className="mt-1 text-xs text-blue-700">{m.error}</div> : null}
              {m.status === 'failed' ? (
                <form action={resendSmsAction} className="mt-2"><input type="hidden" name="locale" value={locale} /><input type="hidden" name="id" value={m.id} /><button className="text-xs font-semibold text-black underline">Resend</button></form>
              ) : null}
            </li>
          ))}
          {(sms ?? []).length === 0 ? <li className="text-sm text-neutral-600">—</li> : null}
        </ul>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10 text-sm text-neutral-600">...</div>}>
      <DashboardContent locale={locale} />
    </Suspense>
  );
}
