"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Phone } from "@/components/icons";
import { siteConfig } from "@/config/site";

export function MobileCta({ locale }: { locale: "fr" | "ar" }) {
  const pathname = usePathname() || "";
  // The booking page already has the booking flow in view; admin/staff use their own workspace nav.
  if (/^\/(fr|ar)\/(book|admin)(\/|$)/.test(pathname)) return null;

  const label = locale === "ar" ? "احجز الآن" : "Réserver";
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <a
          href={`tel:${siteConfig.phone}`}
          aria-label={locale === "ar" ? "اتصل بالورشة" : "Appeler l'atelier"}
          className="btn btn-outline btn-sm !min-h-12 w-12 shrink-0 !px-0"
        >
          <Phone size={18} />
        </a>
        <Link href={`/${locale}/book`} className="btn btn-primary !min-h-12 flex-1 !text-[15px]">
          <Calendar size={18} />
          {label}
        </Link>
      </div>
    </div>
  );
}
