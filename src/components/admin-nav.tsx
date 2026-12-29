import Link from "next/link";

export function AdminNav({ locale, active }: { locale: "fr" | "ar"; active: "home" | "dashboard" | "staff" | "sms" }) {
  const items: { key: "home" | "dashboard" | "staff" | "sms"; href: string; label: string }[] = [
    { key: "home", href: `/${locale}/admin`, label: locale === "ar" ? "نظرة عامة" : "Vue d'ensemble" },
    { key: "dashboard", href: `/${locale}/admin/dashboard`, label: locale === "ar" ? "لوحة التحكم" : "Tableau de bord" },
    { key: "staff", href: `/${locale}/admin/staff`, label: locale === "ar" ? "الموظفون" : "Staff" },
    { key: "sms", href: `/${locale}/admin/sms`, label: locale === "ar" ? "الرسائل" : "SMS" },
  ];
  return (
    <nav className="mt-6" aria-label="Admin">
      <div className="grid grid-cols-2 gap-1 rounded-ui border border-line bg-paper p-1 sm:inline-flex">
        {items.map((it) => (
          <Link
            key={it.key}
            href={it.href}
            aria-current={active === it.key ? "page" : undefined}
            className={`inline-flex min-h-10 items-center justify-center rounded-[3px] px-3.5 text-[13px] font-bold transition-colors sm:shrink-0 sm:justify-start ${
              active === it.key
                ? "bg-ink text-white shadow-[0_1px_2px_rgba(10,10,11,0.2)]"
                : "text-muted hover:bg-white hover:text-ink"
            }`}
          >
            {it.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
