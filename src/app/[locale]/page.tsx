import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";
import { ArrowRight, Calendar, Check, Clock, MapPin, Phone, Sparkle, WhatsApp } from "@/components/icons";
import { HeroVisual } from "@/components/ui/hero-visual";
import { BeforeAfter } from "@/components/ui/before-after";
import { HoursPanel, LiveStatus } from "@/components/live-hours";
import { Reveal } from "@/components/ui/reveal";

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

  const whatsappHref = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(dict.contact.whatsappPrefill)}`;
  const statusLabels = {
    open: dict.common.open,
    closed: dict.common.closed,
    until: dict.common.until,
    opensAt: dict.common.opensAt,
    loading: dict.common.loading,
    days: {
      monday: dict.hours.monday,
      tuesday: dict.hours.tuesday,
      wednesday: dict.hours.wednesday,
      thursday: dict.hours.thursday,
      friday: dict.hours.friday,
      saturday: dict.hours.saturday,
      sunday: dict.hours.sunday,
    },
  };

  return (
    <>
      {/* HERO */}
      <section className="hero-surface relative overflow-hidden">
        <div className="shell relative grid gap-10 pb-14 pt-8 sm:pt-10 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-14">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent">{dict.hero.eyebrow}</p>
            <h1 className="mt-5 font-display text-[clamp(2.5rem,8.2vw,4.9rem)] uppercase leading-[0.95] tracking-[-0.015em] text-ink">
              {dict.hero.title}
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-7 text-muted sm:text-base">
              {dict.hero.subtitle}
            </p>

            <div className="mt-5">
              <LiveStatus labels={statusLabels} />
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={`/${locale}/book`} className="btn btn-primary">
                <Calendar size={18} />
                {dict.hero.cta}
              </Link>
              <Link href={`/${locale}#services`} className="btn btn-outline">
                {dict.hero.secondaryCta}
                <ArrowRight size={17} />
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-line pt-5 text-[13px] font-semibold text-ink/80">
              {[dict.hero.factBooking, dict.hero.factLoyalty, dict.hero.factCity].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-[3px] bg-accent-soft text-accent">
                    <Check size={13} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <HeroVisual caption={dict.hero.visualCaption} />
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-20 border-t border-line bg-white">
        <div className="shell section-pad">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent">{dict.services.eyebrow}</p>
              <h2 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
                {dict.services.title}
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">{dict.services.subtitle}</p>
            </div>
            <Link href={`/${locale}/book`} className="btn btn-outline hidden shrink-0 sm:inline-flex">
              {dict.common.reserve}
              <ArrowRight size={17} />
            </Link>
          </Reveal>

          <Reveal delay={80} className="mt-10 border-t border-ink/20 sm:mt-12">
            {siteConfig.services.map((service) => {
              const item = dict.services.items[service.id];
              const highlight = service.id === "complete";
              return (
                <article
                  key={service.id}
                  className={`group grid gap-4 border-b border-line py-6 transition-colors sm:py-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10 ${
                    highlight ? "bg-accent-soft/60 px-4 sm:px-6" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        highlight ? "bg-accent" : "bg-ink/25"
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
                          {item.name}
                        </h3>
                        {highlight ? (
                          <span className="rounded-[3px] bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                            {dict.services.popular}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted">{item.description}</p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink/70">
                        <Clock size={14} className="text-accent" />
                        {dict.services.duration} :{" "}
                        <span className="tnum" dir="ltr">
                          {service.durationMin} {dict.services.min}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 ps-6 md:justify-end md:ps-0">
                    <p className="whitespace-nowrap text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                      <span dir="ltr" className="tnum">
                        {service.priceTnd} {dict.services.currency}
                      </span>
                    </p>
                    <Link
                      href={`/${locale}/book?service=${service.id}`}
                      aria-label={`${dict.services.bookAria} — ${item.name}`}
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-ui border transition-colors ${
                        highlight
                          ? "border-accent bg-accent text-white hover:bg-ink hover:border-ink"
                          : "border-ink/20 text-ink hover:border-accent hover:bg-accent hover:text-white"
                      }`}
                    >
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="scroll-mt-20 border-t border-line bg-paper">
        <div className="shell section-pad">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-accent">{dict.process.eyebrow}</p>
            <h2 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
              {dict.process.title}
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-muted">{dict.process.subtitle}</p>
          </Reveal>

          <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
            <span
              className="pointer-events-none absolute inset-x-0 top-6 hidden h-px bg-ink/15 md:block"
              aria-hidden="true"
            />
            {steps.map((step, index) => (
              <Reveal
                key={step.key}
                as="li"
                delay={index * 90}
                className="relative md:pe-8"
              >
                <span className="relative z-[1] inline-flex h-12 w-12 items-center justify-center rounded-ui border border-ink/15 bg-white text-sm font-extrabold tabular-nums text-accent shadow-[0_1px_0_rgba(10,10,11,0.06)]">
                  {step.num}
                </span>
                <h3 className="mt-5 text-xl font-bold tracking-[-0.02em] text-ink">{step.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-7 text-muted">{step.desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* LOYALTY */}
      <section id="loyalty" className="scroll-mt-20 border-t border-line bg-white">
        <div className="shell section-pad grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <Reveal className="max-w-xl">
            <p className="eyebrow text-accent">{dict.loyalty.eyebrow}</p>
            <h2 className="mt-4 whitespace-pre-line font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
              {dict.loyalty.title}
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-muted">{dict.loyalty.subtitle}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={`/${locale}/login`} className="btn btn-primary">
                {dict.loyalty.loginCta}
                <ArrowRight size={17} />
              </Link>
              <a href={`/${locale}#hours`} className="btn btn-outline">
                {dict.nav.hours}
              </a>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative overflow-hidden rounded-ui border border-ink/15 bg-ink p-5 text-white sm:p-7">
              <div
                className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full bg-accent/40 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">
                    {dict.loyalty.memberLabel}
                  </p>
                  <p className="mt-1 font-display text-2xl uppercase tracking-wide">SpeedWash</p>
                </div>
                <Sparkle size={26} className="text-blue-300" />
              </div>

              <div className="relative mt-7 grid grid-cols-6 gap-1.5 sm:gap-2.5">
                {Array.from({ length: 6 }).map((_, i) => {
                  const sixth = i === 5;
                  return (
                    <div
                      key={i}
                      className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-ui border text-sm font-bold ${
                        sixth
                          ? "border-accent bg-accent text-white"
                          : "border-white/20 bg-white/[0.04] text-white/85"
                      }`}
                    >
                      {sixth ? (
                        <>
                          <Sparkle size={16} />
                          <span className="text-[8px] font-bold uppercase leading-none tracking-wide sm:text-[10px]">
                            {dict.loyalty.free}
                          </span>
                        </>
                      ) : (
                        <span className="tnum">{i + 1}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="relative mt-5 flex items-center justify-between gap-4 text-xs text-white/60">
                <span>{dict.loyalty.stepFive}</span>
                <span className="font-semibold text-white">{dict.loyalty.stepSix}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BEFORE / AFTER */}
      <section id="result" className="scroll-mt-20 border-t border-line bg-paper">
        <div className="shell section-pad grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-14">
          <Reveal>
            <p className="eyebrow text-accent">{dict.beforeAfter.eyebrow}</p>
            <h2 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
              {dict.beforeAfter.title}
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">{dict.beforeAfter.subtitle}</p>
          </Reveal>
          <Reveal delay={100}>
            <BeforeAfter
              labels={dict.beforeAfter}
              beforeImage={siteConfig.media.beforeAfter.before}
              afterImage={siteConfig.media.beforeAfter.after}
            />
          </Reveal>
        </div>
      </section>

      {/* HOURS & CONTACT */}
      <section id="hours" className="scroll-mt-20 border-t border-line bg-white">
        <div className="shell section-pad">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <Reveal>
              <p className="eyebrow text-accent">{dict.hours.eyebrow}</p>
              <h2 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
                {dict.hours.title}
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">{dict.hours.subtitle}</p>

              <HoursPanel
                className="mt-7"
                labels={{
                  ...statusLabels,
                  todayLabel: dict.hours.todayLabel,
                  closedDay: dict.hours.closedDay,
                }}
              />
            </Reveal>

            <Reveal delay={100} id="contact" className="scroll-mt-20">
              <p className="eyebrow text-accent">{dict.contact.eyebrow}</p>
              <h2 className="mt-4 font-display text-4xl uppercase leading-[0.98] text-ink sm:text-5xl">
                {dict.contact.title}
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">{dict.contact.subtitle}</p>

              <div className="mt-7 overflow-hidden rounded-ui border border-line bg-paper">
                <iframe
                  title={dict.contact.mapTitle}
                  src={siteConfig.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-56 w-full border-0 sm:h-64"
                />
              </div>

              <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
                <div className="flex items-start justify-between gap-6 py-4">
                  <dt className="inline-flex items-center gap-2 text-muted">
                    <MapPin size={16} className="text-accent" />
                    {dict.contact.addressLabel}
                  </dt>
                  <dd className="text-end font-semibold text-ink">{siteConfig.address}</dd>
                </div>
                <div className="flex items-start justify-between gap-6 py-4">
                  <dt className="inline-flex items-center gap-2 text-muted">
                    <Phone size={16} className="text-accent" />
                    {dict.contact.phoneLabel}
                  </dt>
                  <dd>
                    <a
                      href={`tel:${siteConfig.phone}`}
                      dir="ltr"
                      className="font-semibold text-ink underline decoration-accent/40 underline-offset-4 transition-colors hover:text-accent"
                    >
                      +216 26 337 185
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={siteConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-dark"
                >
                  <MapPin size={17} />
                  {dict.contact.mapCta}
                </a>
                <a href={`tel:${siteConfig.phone}`} className="btn btn-outline">
                  <Phone size={17} />
                  {dict.contact.callCta}
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <WhatsApp size={17} />
                  {dict.contact.whatsappCta}
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
