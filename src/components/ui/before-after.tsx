"use client";

import { useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";

function CarShape({ clean }: { clean: boolean }) {
  return (
    <svg viewBox="0 0 800 460" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={clean ? "sky-clean" : "sky-dirty"} x1="0" y1="0" x2="0" y2="1">
          {clean ? (
            <>
              <stop offset="0%" stopColor="#0d1b3a" />
              <stop offset="55%" stopColor="#132a5e" />
              <stop offset="100%" stopColor="#0a0d16" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#3c3b36" />
              <stop offset="60%" stopColor="#55524a" />
              <stop offset="100%" stopColor="#201f1c" />
            </>
          )}
        </linearGradient>
        <linearGradient id={clean ? "body-clean" : "body-dirty"} x1="0" y1="0" x2="0" y2="1">
          {clean ? (
            <>
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="38%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#0b1c4a" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#5b6068" />
              <stop offset="50%" stopColor="#4a4d52" />
              <stop offset="100%" stopColor="#2d2f31" />
            </>
          )}
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={clean ? "#bfdbfe" : "#8b8f8c"} />
          <stop offset="45%" stopColor={clean ? "#1e3a8a" : "#3b3e3c"} />
          <stop offset="100%" stopColor="#0a0a0b" />
        </linearGradient>
        <radialGradient id={clean ? "floor-clean" : "floor-dirty"} cx="50%" cy="50%" r="60%">
          {clean ? (
            <>
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#6b5c46" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0" />
            </>
          )}
        </radialGradient>
        <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="800" height="460" fill={`url(#${clean ? "sky-clean" : "sky-dirty"})`} />
      {clean ? (
        <>
          <circle cx="650" cy="90" r="160" fill="#3b82f6" opacity="0.16" />
          <circle cx="650" cy="90" r="95" fill="#93c5fd" opacity="0.12" />
          <path d="M0 76h800M0 152h800M0 228h800M0 304h800" stroke="#93c5fd" strokeOpacity="0.07" />
        </>
      ) : (
        <>
          <rect width="800" height="460" fill="#2b2923" opacity="0.35" />
          <circle cx="140" cy="80" r="120" fill="#a8a29e" opacity="0.1" />
        </>
      )}

      <rect y="340" width="800" height="120" fill="#07080b" />
      <ellipse cx="400" cy="362" rx="330" ry="62" fill={`url(#${clean ? "floor-clean" : "floor-dirty"})`} />

      {/* car body */}
      <g>
        <path
          d="M116 320c-6-28 8-52 40-62l60-20 62-74c20-24 50-36 88-36h116c38 0 70 15 98 43l54 53 72 18c32 8 48 28 50 58l2 20c1 15-7 22-22 22h-58a74 74 0 0 0-144 0H244a74 74 0 0 0-144 0h-36c-10 0-16-6-18-16Z"
          fill={`url(#${clean ? "body-clean" : "body-dirty"})`}
          stroke={clean ? "#93c5fd" : "#6b6e72"}
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* windows */}
        <path
          d="M300 146h98v64h-152Z"
          fill="url(#glass)"
        />
        <path d="M418 146h82c16 0 32 7 46 20l42 44h-170Z" fill="url(#glass)" />
        <path d="M398 138v78" stroke={clean ? "#0b1c4a" : "#2c2d2c"} strokeWidth="7" />
        <path d="M288 214h340" stroke={clean ? "#0b1c4a" : "#2c2d2c"} strokeWidth="2" strokeOpacity="0.6" />

        {/* after shine details */}
        {clean ? (
          <>
            <path d="M128 282c120-18 388-26 566-4" stroke="url(#shine)" strokeWidth="7" strokeLinecap="round" />
            <path d="M176 246c104-10 284-14 430-4" stroke="#93c5fd" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
            <path d="M318 156h56l-34 44h-44Z" fill="#ffffff" opacity="0.18" />
            <path d="M500 160c22 4 40 14 56 30l14 14h-68Z" fill="#ffffff" opacity="0.14" />
            <path d="M236 332h344" stroke="#000" strokeOpacity="0.25" strokeWidth="3" />
            <g fill="#fff">
              <path d="M636 236c2 10 5 13 15 15-10 2-13 5-15 15-2-10-5-13-15-15 10-2 13-5 15-15Z" opacity="0.9" />
              <path d="M672 270c1.2 6 3 7.8 9 9-6 1.2-7.8 3-9 9-1.2-6-3-7.8-9-9 6-1.2 7.8-3 9-9Z" opacity="0.75" />
              <path d="M200 170c1.5 7 4 9.5 11 11-7 1.5-9.5 4-11 11-1.5-7-4-9.5-11-11 7-1.5 9.5-4 11-11Z" opacity="0.7" />
            </g>
            <g fill="#dbeafe" opacity="0.75">
              <circle cx="120" cy="102" r="3" />
              <circle cx="690" cy="60" r="2.5" />
              <circle cx="570" cy="52" r="2" />
              <circle cx="740" cy="140" r="3" />
              <circle cx="72" cy="190" r="2" />
            </g>
          </>
        ) : (
          <>
            {/* dust and mud */}
            <path d="M140 292c120-24 394-28 556-6" stroke="#8a7a63" strokeOpacity="0.45" strokeWidth="12" strokeLinecap="round" />
            <g fill="#7c6a52" opacity="0.7">
              <ellipse cx="286" cy="300" rx="34" ry="13" />
              <ellipse cx="382" cy="320" rx="20" ry="9" />
              <ellipse cx="228" cy="322" rx="16" ry="7" />
              <ellipse cx="500" cy="300" rx="28" ry="11" />
              <ellipse cx="566" cy="322" rx="14" ry="6" />
              <circle cx="330" cy="272" r="5" />
              <circle cx="452" cy="286" r="7" />
              <circle cx="610" cy="290" r="4" />
              <circle cx="182" cy="280" r="5" />
            </g>
            <g fill="#a8a29e" opacity="0.4">
              <ellipse cx="300" cy="210" rx="60" ry="16" />
              <ellipse cx="520" cy="230" rx="76" ry="14" />
              <circle cx="640" cy="258" r="22" />
              <circle cx="160" cy="300" r="18" />
            </g>
            <g fill="#e7e5e4" opacity="0.25">
              <circle cx="120" cy="90" r="2.5" />
              <circle cx="660" cy="70" r="3" />
              <circle cx="540" cy="120" r="2" />
              <circle cx="730" cy="170" r="2.5" />
            </g>
          </>
        )}

        {/* wheels */}
        {[244, 574].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="338" r="54" fill="#080808" stroke="#1f2937" strokeWidth="6" />
            <circle cx={cx} cy="338" r="30" fill={clean ? "#1e293b" : "#3a3733"} stroke={clean ? "#64748b" : "#57534e"} strokeWidth="5" />
            <circle cx={cx} cy="338" r="10" fill={clean ? "#94a3b8" : "#78716c"} />
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <path
                key={angle}
                d={`M${cx} 338 l${(Math.cos((angle * Math.PI) / 180) * 26).toFixed(2)} ${(Math.sin((angle * Math.PI) / 180) * 26).toFixed(2)}`}
                stroke={clean ? "#64748b" : "#57534e"}
                strokeWidth="5"
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}
      </g>

      {/* foreground sheen */}
      {clean ? (
        <path d="M0 430c180-26 560-26 800 0v30H0Z" fill="#1d4ed8" opacity="0.22" />
      ) : (
        <path d="M0 430c180-18 560-18 800 0v30H0Z" fill="#6b5c46" opacity="0.18" />
      )}
    </svg>
  );
}

export function BeforeAfter({
  labels,
  beforeImage,
  afterImage,
  className = "",
}: {
  labels: {
    eyebrow: string;
    title: string;
    subtitle: string;
    before: string;
    after: string;
    sliderLabel: string;
    placeholder: string;
    hint: string;
  };
  beforeImage: string | null;
  afterImage: string | null;
  className?: string;
}) {
  const [position, setPosition] = useState(50);
  const hasPhotos = Boolean(beforeImage && afterImage);

  return (
    <div className={className}>
      <div
        className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-ui border border-ink/10 bg-ink"
        dir="ltr"
      >
        {/* after layer (base) */}
        <div className="absolute inset-0">
          {hasPhotos ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={afterImage!} alt={labels.after} className="h-full w-full object-cover" />
          ) : (
            <CarShape clean />
          )}
        </div>

        {/* before layer, clipped on the left */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {hasPhotos ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={beforeImage!} alt={labels.before} className="h-full w-full object-cover" />
          ) : (
            <CarShape clean={false} />
          )}
        </div>

        <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-ui bg-black/60 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur">
          {labels.before}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-ui bg-accent px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
          {labels.after}
        </span>

        {!hasPhotos ? (
          <span className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-ui bg-black/55 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white/80 backdrop-blur">
            {labels.placeholder}
          </span>
        ) : null}

        <div className="ba-handle" style={{ left: `${position}%` } as CSSProperties}>
          <span className="ba-knob">
            <ChevronLeft size={18} />
            <ChevronRight size={18} />
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={labels.sliderLabel}
          aria-valuetext={`${position}%`}
          className="ba-range"
        />
      </div>
      <p className="mt-3 text-xs text-muted">{labels.hint}</p>
    </div>
  );
}
