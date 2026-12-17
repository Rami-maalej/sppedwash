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

  return (
    <>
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
        <div className="relative z-10 mx-auto grid min-h-[calc(100svh-73px)] max-w-6xl gap-10 px-5 py-14 sm:px-6 sm:py-18 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] text-blue-700 uppercase">
              {dict.hero.eyebrow}
            </p>
            <h1 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-black sm:text-5xl lg:text-6xl">
              {dict.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-neutral-700 sm:text-lg">
              {dict.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${locale}/book`}
                className="inline-flex min-h-12 items-center justify-center rounded-none bg-blue-700 px-6 text-sm font-medium text-white transition hover:bg-blue-800"
              >
                {dict.hero.cta}
              </Link>
              <a
                href="#services"
                className="inline-flex min-h-12 items-center justify-center rounded-none border border-black/20 bg-transparent px-6 text-sm font-medium text-foreground transition hover:border-blue-700 hover:bg-blue-50"
              >
                {dict.hero.secondaryCta}
              </a>
            </div>
          </div>

          <div className="grid gap-4 border-t border-black/15 pt-6 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-10">
            <div>
              <p className="text-xs tracking-[0.18em] text-neutral-600 uppercase">{dict.contact.addressLabel}</p>
              <p className="mt-2 text-base leading-7 text-foreground">{siteConfig.address}</p>
            </div>
            <div>
              <p className="text-xs tracking-[0.18em] text-neutral-600 uppercase">{dict.hours.eyebrow}</p>
              <p className="mt-2 text-base leading-7 text-foreground">{siteConfig.hours}</p>
            </div>
            <div>
              <p className="text-xs tracking-[0.18em] text-neutral-600 uppercase">{dict.contact.phoneLabel}</p>
              <a
                href={`tel:${siteConfig.phone}`}
                className="mt-2 inline-block text-base leading-7 text-foreground underline decoration-black/30 underline-offset-4 hover:decoration-blue-700"
                dir="ltr"
              >
                {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>
      </section>


      <section id="services" className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-blue-700 uppercase">{dict.services.eyebrow}</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-4xl">
            {dict.services.title}
          </h2>
          <p className="mt-4 text-base leading-7 text-neutral-700">{dict.services.subtitle}</p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {siteConfig.services.map((service) => {
            const item = dict.services.items[service.id];
            return (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-none border border-black/15 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-xl font-semibold tracking-tight text-black">{item.name}</h3>
                    <p className="shrink-0 text-sm font-medium text-black">
                      <span className="text-neutral-600">{dict.services.from} </span>
                      {service.priceTnd} <span className="text-neutral-600">{dict.services.currency}</span>
                    </p>
                  </div>
                  <p className="mt-4 max-w-md text-sm leading-7 text-neutral-700">{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="hours" className="border-y border-black/15 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-blue-700 uppercase">{dict.hours.eyebrow}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-black sm:text-4xl">
              {dict.hours.title}
            </h2>
            <p className="mt-4 text-base leading-7 text-neutral-700">{dict.hours.subtitle}</p>
          </div>
          <div className="rounded-none border border-black/15 bg-white p-6 sm:p-8">
            <p className="text-sm font-medium text-neutral-600">{dict.hours.openLabel}</p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              {siteConfig.hours}
            </p>
            <p className="mt-6 text-sm leading-7 text-neutral-700">{siteConfig.address}</p>
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-8 rounded-none bg-black px-6 py-10 text-white sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-blue-300 uppercase">{dict.contact.eyebrow}</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{dict.contact.title}</h2>
            <dl className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-neutral-400">{dict.contact.addressLabel}</dt>
                <dd className="mt-2 text-base leading-7 text-white">{siteConfig.address}</dd>
              </div>
              <div>
                <dt className="text-sm text-neutral-400">{dict.contact.phoneLabel}</dt>
                <dd className="mt-2 text-base leading-7 text-white">
                  <a href={`tel:${siteConfig.phone}`} dir="ltr" className="underline decoration-blue-700 underline-offset-4 hover:decoration-blue-700">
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
              className="inline-flex min-h-12 items-center justify-center rounded-none border border-blue-700 px-6 text-sm font-medium text-white transition hover:border-blue-700 hover:bg-blue-900"
            >
              {dict.contact.mapCta}
            </a>
            <Link
              href={`/${locale}/book`}
              className="inline-flex min-h-12 items-center justify-center rounded-none bg-white px-6 text-sm font-medium text-black transition hover:bg-blue-50"
            >
              {dict.hero.cta}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
