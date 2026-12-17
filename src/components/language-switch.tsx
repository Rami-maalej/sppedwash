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
    <div className="flex items-center gap-1 rounded-none border border-black/15 bg-white p-1" aria-label={label}>
      {siteConfig.locales.map((target) => {
        const active = target === locale;
        return (
          <Link
            key={target}
            href={buildHref(target)}
            className={`inline-flex min-h-9 min-w-10 items-center justify-center rounded-none px-2 text-xs font-medium transition ${
              active ? "bg-black text-white" : "text-neutral-700 hover:text-foreground"
            }`}
            aria-current={active ? "true" : undefined}
          >
            {target.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
