import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/config/site";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { getCustomerIdFromCookie } from "@/lib/checkin";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { Calendar, User } from "@/components/icons";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

async function AuthLink({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const customerId = await getCustomerIdFromCookie();
  const label = customerId ? dict.nav.account : dict.nav.login;
  return (
    <Link
      href={customerId ? `/${locale}/dashboard` : `/${locale}/login`}
      aria-label={label}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-ui border border-white/20 px-2.5 text-xs font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5 sm:px-3 sm:text-[13px]"
    >
      <User size={16} className="hidden sm:block" />
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden" aria-hidden="true">
        {customerId ? (
          <User size={17} />
        ) : (
          <span className="px-1">{locale === "ar" ? "دخول" : "Connexion"}</span>
        )}
      </span>
    </Link>
  );
}

export function SiteHeader({ locale, dict }: Props) {
  const links = [
    { href: `/${locale}#services`, label: dict.nav.services },
    { href: `/${locale}#process`, label: dict.nav.process },
    { href: `/${locale}#loyalty`, label: dict.nav.loyalty },
    { href: `/${locale}#hours`, label: dict.nav.hours },
    { href: `/${locale}#contact`, label: dict.nav.contact },
  ];

  return (
    <header className="on-dark sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur supports-[backdrop-filter]:bg-ink/90">
      <div className="shell flex h-16 items-center justify-between gap-3 !px-4 sm:!px-8">
        <Logo locale={locale} tone="light" className="[&_span:first-child]:hidden min-[400px]:[&_span:first-child]:block" />

        <nav className="hidden items-center gap-7 text-[13px] font-medium text-white/65 lg:flex" aria-label="Primary">
          {links.slice(0, 4).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative py-1.5 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform hover:text-white hover:after:scale-x-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <Suspense fallback={<span className="inline-block h-10 w-10 sm:w-24" aria-hidden="true" />}>
            <AuthLink locale={locale} dict={dict} />
          </Suspense>
          <Link
            href={`/${locale}/book`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-ui bg-accent px-3 text-xs font-bold text-white transition-colors hover:bg-white hover:text-ink sm:px-4 sm:text-[13px]"
          >
            <Calendar size={15} className="hidden sm:block" />
            {dict.nav.book}
          </Link>
        </div>
      </div>

      <nav
        className="shell no-scrollbar flex items-center gap-5 overflow-x-auto border-t border-white/10 py-2.5 text-xs font-medium text-white/60 lg:hidden !px-4 sm:!px-8"
        aria-label="Sections"
      >
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 whitespace-nowrap py-0.5 transition-colors hover:text-white">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
