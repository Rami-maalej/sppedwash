import { siteConfig } from "@/config/site";
import { MapPin } from "@/components/icons";

export function HeroVisual({ caption }: { caption: string }) {
  const photo = siteConfig.media.hero;

  return (
    <figure className="relative">
      <div className="visual-sheen relative aspect-[4/3] w-full overflow-hidden rounded-ui bg-ink sm:aspect-[5/4] lg:aspect-[4/3]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <svg
            viewBox="0 0 720 540"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hv-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#131b2e" />
                <stop offset="55%" stopColor="#0c111d" />
                <stop offset="100%" stopColor="#07080b" />
              </linearGradient>
              <linearGradient id="hv-car" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f8ff7" />
                <stop offset="34%" stopColor="#1d4ed8" />
                <stop offset="100%" stopColor="#0b1b45" />
              </linearGradient>
              <linearGradient id="hv-glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#cfe4ff" />
                <stop offset="40%" stopColor="#1e3a8a" />
                <stop offset="100%" stopColor="#0a0a0b" />
              </linearGradient>
              <radialGradient id="hv-floor" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="hv-glow" cx="75%" cy="15%" r="55%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="hv-shine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect width="720" height="540" fill="url(#hv-bg)" />
            <rect width="720" height="540" fill="url(#hv-glow)" />

            {/* studio light bars */}
            <g stroke="#93c5fd" strokeOpacity="0.1">
              <path d="M0 110h720M0 190h720M0 270h720" />
            </g>
            <rect x="58" y="46" width="160" height="5" rx="2" fill="#bfdbfe" opacity="0.5" />
            <rect x="470" y="46" width="190" height="5" rx="2" fill="#bfdbfe" opacity="0.35" />

            {/* floor */}
            <rect y="392" width="720" height="148" fill="#06070a" />
            <ellipse cx="360" cy="404" rx="300" ry="54" fill="url(#hv-floor)" />

            {/* reflections */}
            <path d="M150 424h420l46 78H104Z" fill="#1d4ed8" opacity="0.16" />
            <path d="M200 430h320l24 48H176Z" fill="#60a5fa" opacity="0.09" />

            {/* car */}
            <g>
              <path
                d="M84 374c-6-26 6-48 38-58l58-18 58-68c18-22 46-34 82-34h112c36 0 66 14 92 40l50 50 66 17c30 8 44 27 46 54l2 19c1 14-6 21-20 21h-50a68 68 0 0 0-132 0H226a68 68 0 0 0-132 0H62c-9 0-14-6-16-15Z"
                fill="url(#hv-car)"
                stroke="#93c5fd"
                strokeOpacity="0.4"
                strokeWidth="1.5"
              />
              <path d="M270 197h90v60h-140Z" fill="url(#hv-glass)" />
              <path d="M378 197h76c15 0 30 6 43 18l38 42h-157Z" fill="url(#hv-glass)" />
              <path d="M360 190v72" stroke="#0b1c4a" strokeWidth="7" />
              <path d="M258 258h310" stroke="#0b1c4a" strokeWidth="2" strokeOpacity="0.6" />

              <path d="M100 330c110-16 360-22 520-2" stroke="url(#hv-shine)" strokeWidth="7" strokeLinecap="round" />
              <path d="M148 296c98-9 262-12 396-3" stroke="#93c5fd" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <path d="M286 206h52l-32 40h-40Z" fill="#ffffff" opacity="0.2" />
              <path d="M452 210c20 4 36 13 50 27l12 13h-62Z" fill="#ffffff" opacity="0.15" />

              {/* wheels */}
              {[226, 550].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="388" r="50" fill="#080808" stroke="#1f2937" strokeWidth="6" />
                  <circle cx={cx} cy="388" r="27" fill="#1e293b" stroke="#64748b" strokeWidth="5" />
                  <circle cx={cx} cy="388" r="9" fill="#94a3b8" />
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <path
                      key={a}
                      d={`M${cx} 388 l${(Math.cos((a * Math.PI) / 180) * 23).toFixed(2)} ${(Math.sin((a * Math.PI) / 180) * 23).toFixed(2)}`}
                      stroke="#64748b"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  ))}
                </g>
              ))}

              {/* sparkles */}
              <g fill="#fff">
                <path d="M584 268c1.8 8.5 4.2 11 12.7 12.7-8.5 1.8-11 4.2-12.7 12.7-1.8-8.5-4.2-11-12.7-12.7 8.5-1.8 11-4.2 12.7-12.7Z" opacity="0.9" />
                <path d="M616 300c1 5 2.6 6.6 7.6 7.6-5 1-6.6 2.6-7.6 7.6-1-5-2.6-6.6-7.6-7.6 5-1 6.6-2.6 7.6-7.6Z" opacity="0.75" />
                <path d="M188 206c1.2 6 3.2 8 9.2 9.2-6 1.2-8 3.2-9.2 9.2-1.2-6-3.2-8-9.2-9.2 6-1.2 8-3.2 9.2-9.2Z" opacity="0.7" />
              </g>
            </g>

            <rect y="510" width="720" height="30" fill="#1d4ed8" opacity="0.2" />
          </svg>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        <figcaption className="absolute inset-x-4 bottom-4 z-[3] flex items-center justify-between gap-3 text-[11px] font-medium text-white/70">
          <span>{photo ? "SpeedWash — Sfax" : caption}</span>
          <span className="inline-flex items-center gap-1.5 rounded-ui border border-white/15 bg-white/10 px-2 py-1 text-white/85 backdrop-blur">
            <MapPin size={12} className="text-blue-300" />
            Sfax, Tunisie
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
