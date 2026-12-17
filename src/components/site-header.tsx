import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/config/site";
import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { LanguageSwitch } from "@/components/language-switch";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

async function AuthLink({ locale }: { locale: Locale }) {
  const customerId = await getCustomerIdFromCookie();
  return (
    <Link
      href={customerId ? `/${locale}/dashboard` : `/${locale}/login`}
      className="inline-flex min-h-11 items-center justify-center border border-black/20 px-3 text-sm font-medium text-black transition-colors hover:border-blue-700 hover:text-blue-700"
    >
      {customerId ? (locale === "ar" ? "حسابي" : "Mon compte") : (locale === "ar" ? "دخول" : "Connexion")}
    </Link>
  );
}

export function SiteHeader({ locale, dict }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/15 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <Link href={`/${locale}`} className="flex min-w-0 items-center gap-2.5" aria-label={siteConfig.name}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-blue-700 text-[11px] font-bold tracking-tight text-white" aria-hidden="true">
            SW
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate text-sm font-bold uppercase tracking-[0.18em] text-black">
              {siteConfig.name}
            </span>
            <span className="mt-1 hidden text-[10px] uppercase tracking-[0.2em] text-neutral-500 sm:block">
              {locale === "ar" ? "غسيل سيارات" : "Lavage auto"}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-neutral-700 md:flex" aria-label="Primary">
          <Link href={`/${locale}#services`} className="border-b border-transparent py-1 transition-colors hover:border-blue-700 hover:text-blue-700">{dict.nav.services}</Link>
          <Link href={`/${locale}#process`} className="border-b border-transparent py-1 transition-colors hover:border-blue-700 hover:text-blue-700">{dict.nav.process}</Link>
          <Link href={`/${locale}#hours`} className="border-b border-transparent py-1 transition-colors hover:border-blue-700 hover:text-blue-700">{dict.nav.hours}</Link>
          <Link href={`/${locale}#contact`} className="border-b border-transparent py-1 transition-colors hover:border-blue-700 hover:text-blue-700">{dict.nav.contact}</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <Suspense fallback={<span className="min-h-11 min-w-[76px]" />}>
            <AuthLink locale={locale} />
          </Suspense>
          <Link
            href={`/${locale}/book`}
            className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            {dict.nav.book}
          </Link>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        className="flex items-center gap-5 overflow-x-auto border-t border-black/10 px-5 py-2.5 text-xs font-medium text-neutral-700 md:hidden"
        aria-label="Mobile"
      >
        <Link href={`/${locale}#services`} className="shrink-0 transition-colors hover:text-blue-700">{dict.nav.services}</Link>
        <Link href={`/${locale}#process`} className="shrink-0 transition-colors hover:text-blue-700">{dict.nav.process}</Link>
        <Link href={`/${locale}#hours`} className="shrink-0 transition-colors hover:text-blue-700">{dict.nav.hours}</Link>
        <Link href={`/${locale}#contact`} className="shrink-0 transition-colors hover:text-blue-700">{dict.nav.contact}</Link>
      </nav>
    </header>
  );
}
