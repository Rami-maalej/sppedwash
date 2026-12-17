import type { Metadata } from "next";
import { Noto_Sans_Arabic, DM_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import "@/app/globals.css";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  display: "swap",
});

export async function generateStaticParams() {
  return siteConfig.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${siteConfig.name} | ${dict.meta.title}`,
    description: dict.meta.description,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg", apple: "/icon.svg" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir}>
      <body className={`${dmSans.variable} ${notoArabic.variable} antialiased`}>
        <div className="min-h-screen bg-white text-black">
          <SiteHeader locale={locale} dict={dict} />
          <main>{children}</main>
          <SiteFooter dict={dict} locale={locale} />
        </div>
      </body>
    </html>
  );
}
