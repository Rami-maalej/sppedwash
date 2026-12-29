"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "@/components/icons";

export default function NotFound() {
  const pathname = usePathname() || "";
  const isAr = pathname.startsWith("/ar");

  return (
    <section className="hero-surface">
      <div className="shell flex min-h-[60vh] max-w-xl flex-col items-start justify-center py-16">
        <p className="eyebrow text-accent">404</p>
        <h1 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
          {isAr ? "الصفحة غير موجودة" : "Page introuvable"}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-muted">
          {isAr
            ? "الصفحة التي تبحث عنها غير موجودة أو تم نقلها."
            : "La page que vous cherchez n'existe pas ou a été déplacée."}
        </p>
        <Link href={isAr ? "/ar" : "/fr"} className="btn btn-primary mt-7">
          {isAr ? "العودة إلى الرئيسية" : "Retour à l'accueil"}
          <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
