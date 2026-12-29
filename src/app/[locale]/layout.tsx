import type { Metadata, Viewport } from "next";
import { Anton, Manrope, Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import "@/app/globals.css";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileCta } from "@/components/mobile-cta";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const alexandria = Alexandria({
  variable: "--font-alexandria",
  weight: ["700", "800"],
  subsets: ["arabic"],
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
};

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
    metadataBase: new URL("https://sppedwash.vercel.app"),
    title: `${siteConfig.name} — ${dict.meta.title}`,
    description: dict.meta.description,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg", apple: "/icon.svg" },
    openGraph: {
      title: `${siteConfig.name} — ${dict.meta.title}`,
      description: dict.meta.description,
      locale: locale === "ar" ? "ar_TN" : "fr_TN",
      type: "website",
      siteName: siteConfig.name,
    },
    alternates: {
      languages: { fr: "/fr", ar: "/ar" },
    },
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
      <body
        className={`${anton.variable} ${manrope.variable} ${alexandria.variable} ${plexArabic.variable} antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only z-[60] rounded-ui bg-accent px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {locale === "ar" ? "تجاوز إلى المحتوى" : "Aller au contenu"}
        </a>
        <div className="flex min-h-screen flex-col bg-paper text-ink">
          <SiteHeader locale={locale} dict={dict} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter dict={dict} locale={locale} />
          <div className="h-[72px] md:hidden" aria-hidden="true" />
        </div>
        <MobileCta locale={locale} />
      </body>
    </html>
  );
}
