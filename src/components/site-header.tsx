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
      className="inline-flex min-h-11 items-center justify-center border border-white/25 px-3 text-sm font-medium text-white transition-colors hover:border-blue-400 hover:text-blue-300"
    >
      {customerId ? (locale === "ar" ? "حسابي" : "Mon compte") : (locale === "ar" ? "دخول" : "Connexion")}
    </Link>
  );
}

export function SiteHeader({ locale, dict }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <Link href={`/${locale}`} className="flex min-w-0 items-center gap-2.5" aria-label={siteConfig.name}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-blue-700 text-xs font-bold tracking-tight text-white" aria-hidden="true">
            SW
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate text-sm font-bold uppercase tracking-[0.14em] text-white">
              {siteConfig.name}
            </span>
            <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400 sm:block">
              {locale === "ar" ? "غسيل سيارات" : "Lavage auto"}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-neutral-300 md:flex" aria-label="Primary">
          <Link href={`/${locale}#services`} className="border-b-2 border-transparent py-1 transition-colors hover:border-blue-500 hover:text-white">{dict.nav.services}</Link>
          <Link href={`/${locale}#process`} className="border-b-2 border-transparent py-1 transition-colors hover:border-blue-500 hover:text-white">{dict.nav.process}</Link>
          <Link href={`/${locale}#hours`} className="border-b-2 border-transparent py-1 transition-colors hover:border-blue-500 hover:text-white">{dict.nav.hours}</Link>
          <Link href={`/${locale}#contact`} className="border-b-2 border-transparent py-1 transition-colors hover:border-blue-500 hover:text-white">{dict.nav.contact}</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <Suspense fallback={<span className="min-h-11 min-w-[76px]" />}>
            <AuthLink locale={locale} />
          </Suspense>
          <Link
            href={`/${locale}/book`}
            className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-black"
          >
            {dict.nav.book}
          </Link>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        className="flex items-center gap-5 overflow-x-auto border-t border-white/10 px-5 py-2.5 text-xs font-medium text-neutral-300 md:hidden"
        aria-label="Mobile"
      >
        <Link href={`/${locale}#services`} className="shrink-0 transition-colors hover:text-white">{dict.nav.services}</Link>
        <Link href={`/${locale}#process`} className="shrink-0 transition-colors hover:text-white">{dict.nav.process}</Link>
        <Link href={`/${locale}#hours`} className="shrink-0 transition-colors hover:text-white">{dict.nav.hours}</Link>
        <Link href={`/${locale}#contact`} className="shrink-0 transition-colors hover:text-white">{dict.nav.contact}</Link>
      </nav>
    </header>
  );
}
