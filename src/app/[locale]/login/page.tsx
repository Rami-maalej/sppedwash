import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { LoginForm } from "./login-form";
import { Check, Sparkle } from "@/components/icons";

function safeNext(locale: string, raw: string | undefined): string {
  if (!raw) return `/${locale}/dashboard`;
  if (!raw.startsWith(`/${locale}/`) || raw.includes("//") || raw.includes("\\")) return `/${locale}/dashboard`;
  return raw;
}

async function LoginContent({
  locale,
  searchParams,
}: {
  locale: "fr" | "ar";
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const next = safeNext(locale, sp.next);
  const existing = await getCustomerIdFromCookie();
  if (existing) redirect(next);
  const dict = await getDictionary(locale);

  return (
    <div className="shell py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-ui border border-line bg-white shadow-[0_1px_0_rgba(10,10,11,0.04)] lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="on-dark visual-sheen relative hidden flex-col justify-between bg-ink p-10 text-white lg:flex">
          <div>
            <p className="eyebrow text-blue-300">{dict.login.brandEyebrow}</p>
            <h2 className="mt-5 max-w-sm font-display text-4xl uppercase leading-[1.02]">
              {dict.login.brandTitle}
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">{dict.login.brandBody}</p>
          </div>
          <div className="relative mt-10">
            <ul className="space-y-3 text-sm text-white/80">
              {[dict.login.brandPoint1, dict.login.brandPoint2, dict.login.brandPoint3].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-[3px] bg-accent text-white">
                    <Check size={14} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-2 border-t border-white/15 pt-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-9 flex-1 rounded-ui border ${
                    i === 5 ? "border-accent bg-accent" : "border-white/20 bg-white/5"
                  }`}
                />
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[11px] font-semibold text-white/50">
              <span>{dict.loyalty.stepFive}</span>
              <span className="inline-flex items-center gap-1 text-white/80">
                <Sparkle size={12} className="text-blue-300" />
                {dict.loyalty.stepSix}
              </span>
            </div>
          </div>
        </aside>

        <div className="p-6 sm:p-10">
          <p className="eyebrow text-accent">SpeedWash</p>
          <h1 className="mt-4 font-display text-4xl uppercase leading-none text-ink sm:text-5xl">
            {dict.login.title}
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted">{dict.login.subtitle}</p>
          <div className="mt-8">
            <LoginForm locale={locale} next={sp.next} labels={dict.login} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return (
    <Suspense
      fallback={
        <div className="shell max-w-md py-12">
          <div className="h-10 w-36 animate-pulse rounded-ui bg-ink/10" />
          <div className="mt-6 h-52 animate-pulse rounded-ui bg-ink/5" />
        </div>
      }
    >
      <LoginContent locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}
