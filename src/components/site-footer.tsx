import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/config/site";

type Props = {
  dict: Dictionary;
  locale?: Locale;
};

export function SiteFooter({ dict, locale = "fr" }: Props) {
  const year = 2026;
  return (
    <footer className="border-t border-white/10 bg-black text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center bg-blue-700 text-xs font-bold text-white" aria-hidden="true">SW</span>
            <span className="text-sm font-bold uppercase tracking-[0.14em]">{siteConfig.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-7 text-neutral-400">{dict.footer.tagline}</p>
          <p className="mt-5 text-sm font-medium text-neutral-300" dir="ltr">{siteConfig.hours}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-blue-400">{dict.footer.quickLinks}</p>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
            <li><Link href={`/${locale}#services`} className="transition-colors hover:text-white">{dict.nav.services}</Link></li>
            <li><Link href={`/${locale}#process`} className="transition-colors hover:text-white">{dict.nav.process}</Link></li>
            <li><Link href={`/${locale}#hours`} className="transition-colors hover:text-white">{dict.nav.hours}</Link></li>
            <li><Link href={`/${locale}/book`} className="transition-colors hover:text-white">{dict.nav.book}</Link></li>
            <li><Link href={`/${locale}/login`} className="transition-colors hover:text-white">{locale === "ar" ? "حسابي" : "Mon compte"}</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-blue-400">{dict.footer.contact}</p>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
            <li>{siteConfig.address}</li>
            <li><a href={`tel:${siteConfig.phone}`} dir="ltr" className="transition-colors hover:text-white">{siteConfig.phone}</a></li>
            <li>
              <a href={siteConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-white">
                {dict.contact.mapCta}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} {siteConfig.name}. {dict.footer.rights}</p>
          <p>{siteConfig.address}</p>
        </div>
      </div>
    </footer>
  );
}
