import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/dictionaries";
import { siteConfig } from "@/config/site";
import { getSmsConfig } from "@/lib/env";
import { requireRole, getCurrentProfile } from "@/lib/auth/guards";
import { AdminNav } from "@/components/admin-nav";
import { getSmsTemplatePreview, type SmsLocale } from "@/lib/sms/templates";
import { TestSmsForm } from "./test-sms-form";

async function AdminSmsContent({ locale }: { locale: "fr" | "ar" }) {
  const config = getSmsConfig();
  if (!config.allowUnauthedTest) {
    await requireRole(locale, ["admin", "staff"]);
  }
  const { profile } = await getCurrentProfile();
  const isAdmin = profile?.role === "admin";
  const l = locale as SmsLocale;
  const previews = getSmsTemplatePreview(l);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-neutral-600">Admin</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">Test SMS</h1>
      {isAdmin ? <AdminNav locale={locale} active="sms" /> : null}
      <p className="mt-3 text-sm leading-7 text-neutral-700">
        Sends a real SMS through the configured provider. Failed sends are logged and never cancel bookings or washes.
      </p>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <TestSmsForm defaultPhone={siteConfig.phone} locale={l} />
      </div>

      <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
        <h2 className="text-sm font-semibold text-black">Templates ({l.toUpperCase()})</h2>
        <ul className="mt-4 space-y-3 text-sm text-black">
          {Object.entries(previews).map(([key, value]) => (
            <li key={key} className="rounded-none bg-white px-4 py-3 ring-1 ring-black/15">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-600">{key}</div>
              <div className="mt-2 leading-6">{value}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default async function AdminSmsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-10 text-sm text-neutral-600">...</div>}>
      <AdminSmsContent locale={locale} />
    </Suspense>
  );
}
