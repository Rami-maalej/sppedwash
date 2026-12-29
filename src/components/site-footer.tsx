import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/config/site";
import { Logo } from "@/components/logo";
import { MapPin, Phone, WhatsApp } from "@/components/icons";

type Props = {
  dict: Dictionary;
  locale?: Locale;
};

export function SiteFooter({ dict, locale = "fr" }: Props) {
  // Kept static so the shared layout can be prerendered under Cache Components.
  const year = 2026;
  const whatsappHref = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(dict.contact.whatsappPrefill)}`;

  return (
    <footer className="on-dark border-t border-white/10 bg-ink text-white">
      <div className="shell grid gap-10 py-14 md:grid-cols-12 md:gap-8 md:py-16">
        <div className="md:col-span-5">
          <Logo locale={locale} tone="light" />
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">{dict.footer.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-ui border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70">
              {dict.hours.eyebrow}
            </span>
            <span className="text-xs text-white/50">
              {locale === "ar" ? "الاثنين – الجمعة" : "Lun – Ven"}{" "}
              <span dir="ltr" className="tnum">
                {siteConfig.openingHours.monday.open} – {siteConfig.openingHours.monday.close}
              </span>
              {" · "}
              {locale === "ar" ? "السبت" : "Sam"}{" "}
              <span dir="ltr" className="tnum">
                {siteConfig.openingHours.saturday.open} – {siteConfig.openingHours.saturday.close}
              </span>
            </span>
          </div>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow !text-white/45">{dict.footer.quickLinks}</p>
          <ul className="mt-5 space-y-3 text-sm text-white/70">
            <li><Link href={`/${locale}#services`} className="transition-colors hover:text-white">{dict.nav.services}</Link></li>
            <li><Link href={`/${locale}#process`} className="transition-colors hover:text-white">{dict.nav.process}</Link></li>
            <li><Link href={`/${locale}#loyalty`} className="transition-colors hover:text-white">{dict.nav.loyalty}</Link></li>
            <li><Link href={`/${locale}/book`} className="transition-colors hover:text-white">{dict.nav.book}</Link></li>
            <li><Link href={`/${locale}/login`} className="transition-colors hover:text-white">{dict.nav.account}</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="eyebrow !text-white/45">{dict.footer.contact}</p>
          <ul className="mt-5 space-y-3.5 text-sm">
            <li>
              <a href={`tel:${siteConfig.phone}`} dir="ltr" className="inline-flex items-center gap-2.5 text-white/85 transition-colors hover:text-white">
                <Phone size={16} className="text-accent" />
                +216 26 337 185
              </a>
            </li>
            <li>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/85 transition-colors hover:text-white">
                <WhatsApp size={16} className="text-accent" />
                {dict.contact.whatsappCta}
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-white/65">
              <MapPin size={16} className="mt-0.5 shrink-0 text-accent" />
              <span>
                {siteConfig.address}
                <br />
                <span className="text-xs text-white/45">{dict.contact.eyebrow}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-2 py-5 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {siteConfig.name}. {dict.footer.rights}</p>
          <p>{siteConfig.address}</p>
        </div>
      </div>
    </footer>
  );
}
