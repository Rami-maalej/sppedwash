import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/config/site";
import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { createClient } from "@/lib/supabase/server";
import { LanguageSwitch } from "@/components/language-switch";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

async function AuthLink({ locale }: { locale: Locale }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <Link
      href={user ? `/${locale}/dashboard` : `/${locale}/login`}
      className="hidden min-h-11 items-center justify-center border border-black/20 px-3 text-sm font-medium text-black transition hover:border-blue-700 hover:text-blue-700 sm:inline-flex"
    >
      {user ? (locale === "ar" ? "حسابي" : "Mon compte") : (locale === "ar" ? "دخول" : "Connexion")}
    </Link>
  );
}

export function SiteHeader({ locale, dict }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-black/15 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <Link href={`/${locale}`} className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-[0.18em] text-black uppercase">
            {siteConfig.name}
          </p>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-neutral-700 md:flex" aria-label="Primary">
          <a href="#services" className="transition hover:text-blue-700">{dict.nav.services}</a>
          <a href="#hours" className="transition hover:text-blue-700">{dict.nav.hours}</a>
          <a href="#contact" className="transition hover:text-blue-700">{dict.nav.contact}</a>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <Suspense fallback={<span className="hidden min-h-11 px-3 sm:inline-flex" />}>
            <AuthLink locale={locale} />
          </Suspense>
          <Link
            href={`/${locale}/book`}
            className="inline-flex min-h-11 items-center justify-center bg-blue-700 px-4 text-sm font-medium text-white transition hover:bg-blue-800"
          >
            {dict.nav.book}
          </Link>
        </div>
      </div>
    </header>
  );
}
