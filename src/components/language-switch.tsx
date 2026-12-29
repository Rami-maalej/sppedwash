"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig, type Locale } from "@/config/site";

type Props = {
  locale: Locale;
  label: string;
};

export function LanguageSwitch({ locale, label }: Props) {
  const pathname = usePathname() || `/${locale}`;

  const buildHref = (target: Locale) => {
    const segments = pathname.split("/");
    if (segments.length > 1 && siteConfig.locales.includes(segments[1] as Locale)) {
      segments[1] = target;
      return segments.join("/") || `/${target}`;
    }
    return `/${target}`;
  };

  return (
    <div
      className="flex items-center gap-0.5 rounded-ui border border-white/20 p-0.5"
      role="group"
      aria-label={label}
    >
      {siteConfig.locales.map((target) => {
        const active = target === locale;
        return (
          <Link
            key={target}
            href={buildHref(target)}
            className={`inline-flex min-h-8 min-w-8 items-center justify-center rounded-[2px] px-1.5 text-[11px] font-bold transition-colors sm:min-w-9 sm:px-2 ${
              active ? "bg-white text-ink" : "text-white/60 hover:text-white"
            }`}
            aria-current={active ? "true" : undefined}
            lang={target}
          >
            {target.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
