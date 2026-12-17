import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { LoginForm } from "./login-form";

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
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">SpeedWash</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">{dict.login.title}</h1>
      <p className="mt-3 text-sm leading-7 text-neutral-700">{dict.login.subtitle}</p>
      <div className="mt-8 border border-black/15 bg-white p-6">
        <LoginForm locale={locale} next={sp.next} />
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
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-12 text-sm text-neutral-600">...</div>}>
      <LoginContent locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}
