"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Phone } from "@/components/icons";
import { siteConfig } from "@/config/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const pathname = usePathname() || "";
  const isAr = pathname.startsWith("/ar");

  return (
    <section className="hero-surface">
      <div className="shell flex min-h-[60vh] max-w-xl flex-col items-start justify-center py-16">
        <p className="eyebrow text-accent">SpeedWash</p>
        <h1 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
          {isAr ? "حدث خطأ غير متوقع" : "Un imprévu est survenu"}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-muted">
          {isAr
            ? "حاول مرة أخرى بعد قليل. إذا استمرت المشكلة اتصل بنا مباشرة."
            : "Réessayez dans un instant. Si le problème persiste, appelez-nous directement."}
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-primary">
            {isAr ? "إعادة المحاولة" : "Réessayer"}
          </button>
          <a href={`tel:${siteConfig.phone}`} className="btn btn-outline">
            <Phone size={17} />
            {isAr ? "اتصل بالورشة" : "Appeler l'atelier"}
          </a>
          <Link href={isAr ? "/ar" : "/fr"} className="btn btn-outline">
            {isAr ? "العودة إلى الرئيسية" : "Retour à l'accueil"}
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
