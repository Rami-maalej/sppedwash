import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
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
  const dict = await getDictionary(locale);
  const a = dict.admin;

  return (
    <div className="bg-paper pb-16">
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -end-24 -top-28 h-72 w-72 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="shell relative py-8 sm:py-10">
          <p className="eyebrow text-blue-300">SpeedWash · {a.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl uppercase leading-none sm:text-5xl">{a.testSmsTitle}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">{a.testSmsIntro}</p>
        </div>
      </section>

      <div className="shell relative z-10 -mt-5">
        {isAdmin ? (
          <div className="rounded-ui border border-line bg-white p-2 shadow-[0_12px_34px_-24px_rgba(10,10,11,0.35)]">
            <AdminNav locale={locale} active="sms" />
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
          <section className="rounded-ui border border-line bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{a.testSmsTitle}</h2>
            <div className="mt-4">
              <TestSmsForm
                defaultPhone={siteConfig.phone}
                locale={l}
                labels={{
                  phone: a.phoneLabel,
                  locale: a.localeLabel,
                  template: a.templateLabel,
                  send: a.sendTest,
                  sending: a.sending,
                }}
              />
            </div>
          </section>

          <section className="rounded-ui border border-line bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">
              {a.templates} <span className="text-muted">({l.toUpperCase()})</span>
            </h2>
            <ul className="mt-4 space-y-3">
              {Object.entries(previews).map(([key, value]) => (
                <li key={key} className="rounded-ui border border-line bg-paper p-4 text-sm">
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">{key}</div>
                  <div className="mt-2 leading-6 text-ink">{value}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>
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
    <Suspense
      fallback={
        <div className="shell py-12">
          <div className="h-32 animate-pulse rounded-ui bg-ink/10" />
          <div className="mt-6 h-64 animate-pulse rounded-ui bg-ink/5" />
        </div>
      }
    >
      <AdminSmsContent locale={locale} />
    </Suspense>
  );
}
