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
  const arrow = <span aria-hidden="true" className="inline-block rtl:rotate-180">&rarr;</span>;

  const steps = [
    { key: "book", num: "01", ...dict.process.steps.book },
    { key: "wash", num: "02", ...dict.process.steps.wash },
    { key: "reward", num: "03", ...dict.process.steps.reward },
  ];

  return (
    <>
      {/* HERO */}
      <section className="hero-water border-b-2 border-black">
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

        <div className="relative z-10 mx-auto grid min-h-[calc(100svh-112px)] max-w-7xl items-center gap-12 px-5 py-14 sm:px-6 sm:py-20 md:min-h-[calc(100svh-73px)] lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white">
              <span className="h-1.5 w-1.5 bg-white" aria-hidden="true"></span>
              {dict.hero.eyebrow}
            </p>

            <h1 className="mt-7 max-w-[15ch] text-[2.85rem] font-bold leading-[0.97] tracking-[-0.045em] text-black sm:text-6xl lg:text-7xl xl:text-[5.1rem]">
              {dict.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-neutral-700 sm:text-lg">
              {dict.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${locale}/book`}
                className="inline-flex min-h-14 items-center justify-center gap-2 bg-blue-700 px-8 text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {dict.hero.cta}
                {arrow}
              </Link>
              <Link
                href={`/${locale}#services`}
                className="inline-flex min-h-14 items-center justify-center border-2 border-black bg-white/70 px-8 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {dict.hero.secondaryCta}
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-black/15 pt-6 text-sm font-medium text-neutral-700">
              {[dict.stats.loyaltyLabel, dict.stats.bookingLabel, dict.stats.hoursValue].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center bg-blue-700 text-[11px] font-bold text-white" aria-hidden="true">&#10003;</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Practical info ticket */}
          <aside className="border-2 border-black bg-black text-white shadow-[6px_6px_0_0_#1d4ed8] sm:shadow-[10px_10px_0_0_#1d4ed8]">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-blue-700 text-xs font-bold text-white" aria-hidden="true">SW</span>
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.12em]">{siteConfig.name}</p>
                  <p className="mt-0.5 text-xs text-neutral-400">{siteConfig.address}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1 text-xs font-medium text-neutral-200">
                <span className="h-1.5 w-1.5 bg-blue-400" aria-hidden="true"></span>
                {dict.hours.openLabel}
              </span>
            </div>

            <dl className="divide-y divide-white/15 px-6 text-sm">
              <div className="flex items-start justify-between gap-6 py-4">
                <dt className="text-xs font-medium text-neutral-400">{dict.contact.addressLabel}</dt>
                <dd className="text-end font-medium text-white">{siteConfig.address}</dd>
              </div>
              <div className="flex items-start justify-between gap-6 py-4">
                <dt className="text-xs font-medium text-neutral-400">{dict.footer.hours}</dt>
                <dd className="font-medium tabular-nums text-white" dir="ltr">{siteConfig.hours}</dd>
              </div>
              <div className="flex items-start justify-between gap-6 py-4">
                <dt className="text-xs font-medium text-neutral-400">{dict.contact.phoneLabel}</dt>
                <dd>
                  <a
                    href={`tel:${siteConfig.phone}`}
                    className="font-medium text-white underline decoration-blue-500 underline-offset-4 transition-colors hover:text-blue-300"
                    dir="ltr"
                  >
                    {siteConfig.phone}
                  </a>
                </dd>
              </div>
            </dl>

            <div className="m-6 mt-2 flex items-center justify-between gap-4 bg-blue-700 px-5 py-4">
              <div>
                <p className="text-xs font-medium text-blue-100">{dict.loyalty.eyebrow}</p>
                <p className="mt-0.5 text-base font-bold">{dict.stats.loyaltyValue}</p>
              </div>
              <Link
                href={`/${locale}/login`}
                className="shrink-0 border border-white/40 px-4 py-2 text-xs font-semibold transition-colors hover:border-white hover:bg-white hover:text-blue-700"
              >
                {dict.loyalty.loginCta}
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-blue-700 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 border-s border-t border-white/25 lg:grid-cols-4">
          {[
            { v: dict.stats.loyaltyValue, l: dict.stats.loyaltyLabel },
            { v: dict.stats.hoursValue, l: dict.stats.hoursLabel },
            { v: dict.stats.locationValue, l: dict.stats.locationLabel },
            { v: dict.stats.bookingValue, l: dict.stats.bookingLabel },
          ].map((item) => (
            <div key={item.l} className="border-b border-e border-white/25 px-5 py-6 sm:px-7 sm:py-8">
              <p className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{item.v}</p>
              <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">{item.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-24 bg-black text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-400">{dict.services.eyebrow}</p>
              <h2 className="mt-3 text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-6xl">
                {dict.services.title}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-8 text-neutral-400">
                {dict.services.subtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/book`}
              className="inline-flex min-h-13 w-fit items-center justify-center gap-2 bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {dict.nav.book}
              {arrow}
            </Link>
          </div>

          <div className="mt-14 border-t-2 border-white">
            {siteConfig.services.map((service) => {
              const item = dict.services.items[service.id];
              const highlight = service.id === "complete";
              return (
                <article
                  key={service.id}
                  className={`grid gap-6 border-b border-white/20 py-8 transition-colors sm:py-9 md:grid-cols-[1fr_auto] md:items-center md:gap-10 ${
                    highlight ? "bg-blue-700 px-5 sm:px-8" : "hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-2 h-3 w-3 shrink-0 ${highlight ? "bg-white" : "bg-blue-500"}`}
                      aria-hidden="true"
                    ></span>
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
                          {item.name}
                        </h3>
                        {highlight ? (
                          <span className="bg-white px-2 py-0.5 text-[11px] font-bold text-blue-700">
                            {dict.services.popular}
                          </span>
                        ) : null}
                      </div>
                      <p
                        className={`mt-2 max-w-2xl text-sm leading-7 sm:text-base ${
                          highlight ? "text-blue-50" : "text-neutral-400"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 ps-7 md:justify-end md:ps-0">
                    <div className="text-start md:text-end">
                      <p className={`text-xs font-medium ${highlight ? "text-blue-100" : "text-neutral-500"}`}>
                        {dict.services.from}
                      </p>
                      <p className="mt-0.5 whitespace-nowrap text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                        <span dir="ltr">{service.priceTnd}</span>
                        <span className={`ms-1.5 text-sm font-semibold ${highlight ? "text-blue-100" : "text-neutral-400"}`}>
                          {dict.services.currency}
                        </span>
                      </p>
                    </div>
                    <Link
                      href={`/${locale}/book`}
                      aria-label={`${dict.process.bookService} — ${item.name}`}
                      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center border text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        highlight
                          ? "border-white bg-white text-blue-700 hover:border-black hover:bg-black hover:text-white"
                          : "border-white/30 text-white hover:border-blue-500 hover:bg-blue-600"
                      }`}
                    >
                      {arrow}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="scroll-mt-24 border-b-2 border-black bg-[#eef4ff]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700">{dict.process.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-[-0.035em] text-black sm:text-5xl">
              {dict.process.title}
            </h2>
            <p className="mt-4 text-base leading-8 text-neutral-700">{dict.process.subtitle}</p>
          </div>

          <ol className="mt-14 grid border-t-2 border-black lg:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.key}
                className="border-b border-black/15 py-8 lg:border-b-0 lg:border-e lg:px-8 lg:first:ps-0 lg:last:border-e-0 lg:last:pe-0"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center bg-black text-base font-bold tabular-nums text-white">
                  {step.num}
                </span>
                <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em] text-black">{step.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-neutral-700 sm:text-base">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* LOYALTY */}
      <section id="loyalty" className="scroll-mt-24 bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-blue-700">{dict.loyalty.eyebrow}</p>
            <h2 className="mt-3 whitespace-pre-line text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-black sm:text-5xl lg:text-6xl">
              {dict.loyalty.title}
            </h2>
            <p className="mt-5 text-base leading-8 text-neutral-700">{dict.loyalty.subtitle}</p>
            <Link
              href={`/${locale}/login`}
              className="mt-8 inline-flex min-h-14 items-center justify-center gap-2 bg-blue-700 px-7 text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {dict.loyalty.loginCta}
              {arrow}
            </Link>
          </div>

          <div className="border-2 border-black bg-white p-6 shadow-[6px_6px_0_0_#000] sm:p-8 sm:shadow-[10px_10px_0_0_#000]">
            <div className="flex items-baseline justify-between gap-4 border-b-2 border-black pb-4">
              <span className="text-sm font-bold uppercase tracking-[0.12em] text-black">{siteConfig.name}</span>
              <span className="text-xs font-medium text-neutral-500">{dict.loyalty.eyebrow}</span>
            </div>
            <div className="mt-7 grid grid-cols-6 gap-2 sm:gap-3" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className={`flex aspect-square items-center justify-center border-2 text-sm font-bold sm:text-base ${
                    i === 5
                      ? "border-blue-700 bg-blue-700 text-[10px] text-white sm:text-xs"
                      : "border-black bg-white text-black"
                  }`}
                >
                  {i === 5 ? dict.loyalty.free : i + 1}
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between gap-4 text-sm text-neutral-600">
              <span className="font-medium text-black">{dict.stats.loyaltyValue}</span>
              <span>{dict.loyalty.paid}</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOURS */}
      <section id="hours" className="scroll-mt-24 border-y-2 border-black">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
            <p className="text-sm font-semibold text-blue-700">{dict.hours.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-[-0.035em] text-black sm:text-5xl">
              {dict.hours.title}
            </h2>
            <p className="mt-4 max-w-md text-base leading-8 text-neutral-700">{dict.hours.subtitle}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${locale}/book`}
                className="inline-flex min-h-13 items-center justify-center gap-2 bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-black"
              >
                {dict.hero.cta}
                {arrow}
              </Link>
              <a
                href={siteConfig.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-13 items-center justify-center border-2 border-black px-6 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white"
              >
                {dict.contact.mapCta}
              </a>
            </div>
          </div>

          <div className="bg-black px-5 py-16 text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-neutral-300">
              <span className="h-2 w-2 bg-blue-500" aria-hidden="true"></span>
              {dict.hours.openLabel}
            </p>
            <p className="mt-5 text-6xl font-bold leading-none tracking-[-0.05em] tabular-nums sm:text-7xl" dir="ltr">
              {siteConfig.hours}
            </p>
            <dl className="mt-10 divide-y divide-white/15 border-t border-white/15 text-sm">
              <div className="flex items-start justify-between gap-6 py-4">
                <dt className="text-xs font-medium text-neutral-400">{dict.contact.addressLabel}</dt>
                <dd className="text-end text-base font-medium text-white">{siteConfig.address}</dd>
              </div>
              <div className="flex items-start justify-between gap-6 py-4">
                <dt className="text-xs font-medium text-neutral-400">{dict.contact.phoneLabel}</dt>
                <dd>
                  <a
                    href={`tel:${siteConfig.phone}`}
                    className="text-base font-medium text-white underline decoration-blue-500 underline-offset-4 transition-colors hover:text-blue-300"
                    dir="ltr"
                  >
                    {siteConfig.phone}
                  </a>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-6 py-4">
                <dt className="text-xs font-medium text-neutral-400">{dict.loyalty.eyebrow}</dt>
                <dd className="text-base font-medium text-white">{dict.stats.loyaltyValue}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-24 bg-blue-700 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-sm font-semibold text-blue-100">{dict.contact.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-[-0.035em] sm:text-5xl">
              {dict.contact.title}
            </h2>
            <a
              href={`tel:${siteConfig.phone}`}
              dir="ltr"
              className="mt-5 inline-block text-3xl font-bold tracking-tight tabular-nums underline decoration-white/40 underline-offset-8 transition-colors hover:text-blue-100 sm:text-5xl"
            >
              {siteConfig.phone}
            </a>
            <p className="mt-4 text-base text-blue-100">{siteConfig.address}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href={`/${locale}/book`}
              className="inline-flex min-h-13 items-center justify-center gap-2 bg-white px-7 text-sm font-semibold text-blue-700 transition-colors hover:bg-black hover:text-white"
            >
              {dict.hero.cta}
              {arrow}
            </Link>
            <a
              href={siteConfig.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-13 items-center justify-center border-2 border-white px-7 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-blue-700"
            >
              {dict.contact.mapCta}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
