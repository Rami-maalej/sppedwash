import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type Props = {
  dict: Dictionary;
};

export function SiteFooter({ dict }: Props) {
  const year = 2026;
  return (
    <footer className="border-t border-black/15 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-neutral-700 sm:px-6">
        <p className="font-medium text-foreground">{siteConfig.name}</p>
        <p>{siteConfig.address}</p>
        <p>
          <a className="transition hover:text-foreground" href={`tel:${siteConfig.phone}`}>
            {siteConfig.phone}
          </a>
        </p>
        <p className="pt-2 text-xs text-neutral-600">
          © {year} {siteConfig.name}. {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
