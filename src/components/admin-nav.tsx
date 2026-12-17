import Link from "next/link";

export function AdminNav({ locale, active }: { locale: "fr" | "ar"; active: "home" | "dashboard" | "staff" | "sms" }) {
  const items: { key: "home" | "dashboard" | "staff" | "sms"; href: string; label: string }[] = [
    { key: "home", href: `/${locale}/admin`, label: locale === "ar" ? "نظرة عامة" : "Vue d'ensemble" },
    { key: "dashboard", href: `/${locale}/admin/dashboard`, label: locale === "ar" ? "لوحة التحكم" : "Tableau de bord" },
    { key: "staff", href: `/${locale}/admin/staff`, label: locale === "ar" ? "الموظفون" : "Staff" },
    { key: "sms", href: `/${locale}/admin/sms`, label: locale === "ar" ? "الرسائل" : "SMS" },
  ];
  return (
    <nav className="mt-6 flex flex-wrap gap-2 border-b border-black/15 pb-4" aria-label="Admin">
      {items.map((it) => (
        <Link
          key={it.key}
          href={it.href}
          className={`inline-flex min-h-10 items-center border px-4 text-sm font-medium transition ${
            active === it.key
              ? "border-blue-700 bg-blue-700 text-white"
              : "border-black/20 bg-white text-black hover:border-blue-700 hover:text-blue-700"
          }`}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
