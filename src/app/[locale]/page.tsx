import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const steps = [
    { key: "book", num: "01", ...dict.process.steps.book },
    { key: "wash", num: "02", ...dict.process.steps.wash },
    { key: "reward", num: "03", ...dict.process.steps.reward },
  ];

  return (
    <>
      {/* HERO */}
      <section className="hero-water border-b border-black/15 bg-white">
        <div className="water-layer water-layer--back" aria-hidden="true">
          <svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path fill="#bfdbfe" d="M0,120 C120,160 240,200 360,180 C480,160 600,80 720,90 C840,100 960,180 1080,190 C1200,200 1320,150 1440,130 L1440,220 L0,220 Z"/></svg>
        </div>
        <div className="water-layer water-layer--mid" aria-hidden="true">
          <svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path fill="#60a5fa" d="M0,140 C100,110 220,70 360,90 C500,110 620,170 760,160 C900,150 1020,90 1160,80 C1280,72 1380,100 1440,120 L1440,220 L0,220 Z"/></svg>
        </div>
        <div className="water-layer water-layer--front" aria-hidden="true">
          <svg viewBox="0 0 1440 220" preserveAspectRatio="none"><path fill="#1d4ed8" d="M0,150 C140,180 260,200 400,185 C540,170 660,120 800,125 C940,130 1080,175 1200,180 C1320,185 1400,165 1440,155 L1440,220 L0,220 Z"/></svg>
        </div>
        <span className="foam foam--1" aria-hidden="true"></span>
        <span className="foam foam--2" aria-hidden="true"></span>
        <span className="foam foam--3" aria-hidden="true"></span>
        <span className="foam foam--4" aria-hidden="true"></span>
        <span className="foam foam--5" aria-hidden="true"></span>
        <span className="foam foam--6" aria-hidden="true"></span>

        <div className="relative z-10 mx-auto grid min-h-[calc(100svh-76px)] max-w-6xl items-center gap-12 px-5 py-14 sm:px-6 sm:py-18 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-blue-700/25 bg-white/70 px-3 py-1.5">
              <span className="h-2 w-2 bg-blue-700" aria-hidden="true"></span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-700">
                {dict.hero.eyebrow}
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.04] tracking-tight text-black sm:text-5xl lg:text-6xl">
              {dict.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-neutral-700 sm:text-lg">
              {dict.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${locale}/book`}
                className="inline-flex min-h-12 items-center justify-center gap-2 bg-blue-700 px-7 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                {dict.hero.cta}
                <span aria-hidden="true" className="inline-block rtl:rotate-180">&rarr;</span>
              </Link>
              <a
                href="#services"
                className="inline-flex min-h-12 items-center justify-center border border-black/20 bg-white/70 px-7 text-sm font-semibold text-black transition-colors hover:border-blue-700 hover:text-blue-700"
              >
                {dict.hero.secondaryCta}
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-neutral-700">
              <span className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center bg-blue-700 text-[11px] font-bold text-white" aria-hidden="true">&#10003;</span>
                {dict.stats.loyaltyLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center bg-blue-700 text-[11px] font-bold text-white" aria-hidden="true">&#10003;</span>
                {dict.stats.bookingLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center bg-blue-700 text-[11px] font-bold text-white" aria-hidden="true">&#10003;</span>
                {dict.stats.hoursValue}
              </span>
            </div>
          </div>

          {/* Info card */}
          <aside className="border border-black/15 bg-white/90 shadow-[0_1px_0_0_rgba(0,0,0,0.04)]">
            <div className="border-b border-black/10 px-6 py-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-700">SpeedWash</p>
              <p className="mt-1 text-lg font-semibold tracking-tight text-black">
                {locale === "ar" ? "تفاصيل المحل" : "Infos pratiques"}
              </p>
            </div>
            <dl className="divide-y divide-black/10 px-6">
              <div className="flex items-start justify-between gap-4 py-4">
                <dt className="text-xs uppercase tracking-[0.16em] text-neutral-500">{dict.contact.addressLabel}</dt>
                <dd className="text-end text-sm font-medium text-black">{siteConfig.address}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-4">
                <dt className="text-xs uppercase tracking-[0.16em] text-neutral-500">{dict.footer.hours}</dt>
                <dd className="text-sm font-medium text-black" dir="ltr">{siteConfig.hours}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-4">
                <dt className="text-xs uppercase tracking-[0.16em] text-neutral-500">{dict.contact.phoneLabel}</dt>
                <dd>
                  <a
                    href={`tel:${siteConfig.phone}`}
                    className="text-sm font-medium text-black underline decoration-black/25 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-700"
                    dir="ltr"
                  >
                    {siteConfig.phone}
                  </a>
                </dd>
              </div>
            </dl>
            <div className="m-6 mt-2 flex items-center justify-between gap-4 bg-black px-5 py-4 text-white">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-blue-300">{dict.loyalty.eyebrow}</p>
                <p className="mt-1 text-sm font-semibold">{dict.stats.loyaltyValue}</p>
              </div>
              <Link
                href={`/${locale}/login`}
                className="shrink-0 border border-white/30 px-4 py-2 text-xs font-semibold transition-colors hover:border-blue-300 hover:text-blue-300"
              >
                {dict.loyalty.loginCta}
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="border-b border-black/15 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-black/10 px-5 sm:px-6 lg:grid-cols-4">
          {[
            { v: dict.stats.loyaltyValue, l: dict.stats.loyaltyLabel },
            { v: dict.stats.hoursValue, l: dict.stats.hoursLabel },
            { v: dict.stats.locationValue, l: dict.stats.locationLabel },
            { v: dict.stats.bookingValue, l: dict.stats.bookingLabel },
          ].map((item) => (
            <div key={item.l} className="px-4 py-6 sm:px-6">
              <p className="text-xl font-semibold tracking-tight text-black sm:text-2xl">{item.v}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-neutral-500">{item.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">{dict.services.eyebrow}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-4xl">{dict.services.title}</h2>
            <p className="mt-4 text-base leading-7 text-neutral-700">{dict.services.subtitle}</p>
          </div>
          <Link
            href={`/${locale}/book`}
            className="inline-flex min-h-11 w-fit items-center justify-center border border-black px-5 text-sm font-semibold text-black transition-colors hover:border-blue-700 hover:bg-blue-700 hover:text-white"
          >
            {dict.nav.book}
          </Link>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {siteConfig.services.map((service, index) => {
            const item = dict.services.items[service.id];
            const highlight = service.id === "complete";
            return (
              <article
                key={service.id}
                className={`flex flex-col justify-between border p-6 transition-colors sm:p-7 ${
                  highlight
                    ? "border-black bg-black text-white"
                    : "border-black/15 bg-white text-black hover:border-blue-700"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold tracking-[0.18em] ${highlight ? "text-blue-300" : "text-blue-700"}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-xl font-semibold tracking-tight">{item.name}</h3>
                    </div>
                    <p className="shrink-0 text-end text-sm font-semibold">
                      <span className={`block text-[10px] font-medium uppercase tracking-[0.14em] ${highlight ? "text-neutral-400" : "text-neutral-500"}`}>
                        {dict.services.from}
                      </span>
                      {service.priceTnd} <span className={highlight ? "text-neutral-400" : "text-neutral-500"}>{dict.services.currency}</span>
                    </p>
                  </div>
                  <p className={`mt-4 max-w-md text-sm leading-7 ${highlight ? "text-neutral-300" : "text-neutral-700"}`}>
                    {item.description}
                  </p>
                </div>
                <Link
                  href={`/${locale}/book`}
                  className={`mt-8 inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors ${
                    highlight
                      ? "border-blue-300 text-blue-300 hover:border-white hover:text-white"
                      : "border-black text-black hover:border-blue-700 hover:text-blue-700"
                  }`}
                >
                  {dict.process.bookService}
                  <span aria-hidden="true" className="inline-block rtl:rotate-180">&rarr;</span>
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="scroll-mt-20 border-y border-black/15 bg-[#f4f7fd]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">{dict.process.eyebrow}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-4xl">{dict.process.title}</h2>
            <p className="mt-4 text-base leading-7 text-neutral-700">{dict.process.subtitle}</p>
          </div>

          <ol className="mt-12 grid gap-4 lg:grid-cols-3">
            {steps.map((step) => (
              <li key={step.key} className="flex flex-col border border-black/15 bg-white p-6 sm:p-7">
                <span className="text-4xl font-semibold leading-none tracking-tight text-blue-700">{step.num}</span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-black">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-700">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* LOYALTY */}
      <section id="loyalty" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 border border-black bg-black px-6 py-10 text-white sm:px-10 sm:py-14 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-300">{dict.loyalty.eyebrow}</p>
            <h2 className="mt-4 whitespace-pre-line text-3xl font-semibold tracking-tight sm:text-4xl">
              {dict.loyalty.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-neutral-300 sm:text-base">{dict.loyalty.subtitle}</p>
            <Link
              href={`/${locale}/login`}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              {dict.loyalty.loginCta}
              <span aria-hidden="true" className="inline-block rtl:rotate-180">&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-3" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`flex h-14 w-14 items-center justify-center border text-sm font-semibold sm:h-16 sm:w-16 ${
                  i === 5
                    ? "border-blue-500 bg-blue-700 text-white"
                    : "border-white/25 bg-transparent text-white/80"
                }`}
              >
                {i === 5 ? dict.loyalty.free : i + 1}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOURS / LOCATION */}
      <section id="hours" className="scroll-mt-20 border-y border-black/15 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">{dict.hours.eyebrow}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-4xl">{dict.hours.title}</h2>
            <p className="mt-4 text-base leading-7 text-neutral-700">{dict.hours.subtitle}</p>
            <dl className="mt-8 grid gap-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-black/10 pb-4">
                <dt className="text-xs uppercase tracking-[0.16em] text-neutral-500">{dict.footer.hours}</dt>
                <dd className="text-lg font-semibold text-black" dir="ltr">{siteConfig.hours}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-black/10 pb-4">
                <dt className="text-xs uppercase tracking-[0.16em] text-neutral-500">{dict.contact.addressLabel}</dt>
                <dd className="text-sm font-medium text-black">{siteConfig.address}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-xs uppercase tracking-[0.16em] text-neutral-500">{dict.contact.phoneLabel}</dt>
                <dd>
                  <a href={`tel:${siteConfig.phone}`} dir="ltr" className="text-sm font-medium text-black underline decoration-black/25 underline-offset-4 transition-colors hover:text-blue-700">
                    {siteConfig.phone}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col justify-between gap-8 border border-black/15 bg-[#f4f7fd] p-6 sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">{dict.hours.openLabel}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-black sm:text-4xl" dir="ltr">{siteConfig.hours}</p>
              <p className="mt-5 text-sm leading-7 text-neutral-700">{siteConfig.address}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={siteConfig.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 flex-1 items-center justify-center bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                {dict.contact.mapCta}
              </a>
              <Link
                href={`/${locale}/book`}
                className="inline-flex min-h-12 flex-1 items-center justify-center border border-black px-5 text-sm font-semibold text-black transition-colors hover:border-blue-700 hover:text-blue-700"
              >
                {dict.hero.cta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section id="contact" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-8 border border-black/15 bg-black px-6 py-10 text-white sm:px-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-300">{dict.contact.eyebrow}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{dict.contact.title}</h2>
            <dl className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-neutral-400">{dict.contact.addressLabel}</dt>
                <dd className="mt-2 text-base leading-7 text-white">{siteConfig.address}</dd>
              </div>
              <div>
                <dt className="text-sm text-neutral-400">{dict.contact.phoneLabel}</dt>
                <dd className="mt-2 text-base leading-7 text-white">
                  <a href={`tel:${siteConfig.phone}`} dir="ltr" className="underline decoration-blue-500 underline-offset-4 transition-colors hover:text-blue-300">
                    {siteConfig.phone}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <a
              href={siteConfig.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:border-blue-300 hover:text-blue-300"
            >
              {dict.contact.mapCta}
            </a>
            <Link
              href={`/${locale}/book`}
              className="inline-flex min-h-12 items-center justify-center bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-blue-100"
            >
              {dict.hero.cta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
