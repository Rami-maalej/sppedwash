import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="4" fill="#1d4ed8" />
      <path
        d="M11 12.5h12.5a4.5 4.5 0 0 1 0 9h-6a4 4 0 0 0 0 8H30"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="30.5" cy="10.5" r="2" fill="#93c5fd" />
    </svg>
  );
}

export function Logo({
  locale,
  tone = "light",
  className = "",
}: {
  locale: "fr" | "ar";
  tone?: "light" | "dark";
  className?: string;
}) {
  const text = tone === "light" ? "text-white" : "text-ink";
  const sub = tone === "light" ? "text-white/50" : "text-muted";
  return (
    <Link
      href={`/${locale}`}
      className={`group inline-flex min-w-0 items-center gap-3 ${className}`}
      aria-label={`SpeedWash — ${locale === "ar" ? "الرئيسية" : "Accueil"}`}
    >
      <BrandMark className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:-rotate-3" />
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={`truncate text-[19px] leading-none ${text}`}
          style={{ fontFamily: "var(--font-anton), sans-serif", letterSpacing: "0.03em" }}
        >
          SPEEDWASH
        </span>
        <span className={`mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.22em] sm:block ${sub}`}>
          {locale === "ar" ? "صفاقس · SFAX" : "SFAX · TUNISIE"}
        </span>
      </span>
    </Link>
  );
}
