import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
    ...props,
  };
}

export function ArrowRight({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={`rtl:rotate-180 ${className}`}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function ArrowLeft({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={`rtl:rotate-180 ${className}`}>
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRight({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={`rtl:rotate-180 ${className}`}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function ChevronLeft({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={`rtl:rotate-180 ${className}`}>
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

export function Phone({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

export function WhatsApp({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className} strokeWidth={1.7}>
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.45L3.5 20.5l1.38-4.28A8.5 8.5 0 1 1 20.5 11.7Z" />
      <path d="M8.9 8.3c.2-.45.4-.46.63-.47l.53.01c.17 0 .4-.06.62.47l.9 2.18c.1.24.17.52 0 .82l-.72 1.04a.5.5 0 0 0-.07.6 8.3 8.3 0 0 0 3.7 3.2.55.55 0 0 0 .61-.18l.86-1.02a.66.66 0 0 1 .72-.16l2.16.97c.27.13.45.2.52.32.06.12.06.68-.16 1.34-.22.65-1.28 1.25-1.75 1.3-.48.05-.93.22-3.14-.66a11 11 0 0 1-4.6-4.04c-.35-.52-1.1-1.72-1.1-3.28 0-1.57.82-2.34 1.1-2.68Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MapPin({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function Clock({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function Check({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function User({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export function Calendar({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <rect x="3.5" y="5" width="17" height="16" rx="1" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </svg>
  );
}

export function Droplet({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3Z" />
      <path d="M9.5 14a2.6 2.6 0 0 0 2.5 2.4" />
    </svg>
  );
}

export function QrCode({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="0.5" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="0.5" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="0.5" />
      <path d="M14 14h2.5v2.5H14zM20.5 14v2.5M14 20.5h2.5M20.5 20.5H18V18" />
    </svg>
  );
}

export function Search({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

export function ClockSmall({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

export function Sparkle({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <path d="M12 3.5c.5 4.2 1.8 5.8 6 6.5-4.2.7-5.5 2.3-6 6.5-.5-4.2-1.8-5.8-6-6.5 4.2-.7 5.5-2.3 6-6.5Z" />
      <path d="M18.5 15.5c.2 1.7.8 2.4 2.5 2.8-1.7.4-2.3 1.1-2.5 2.7-.2-1.6-.8-2.3-2.5-2.7 1.7-.4 2.3-1.1 2.5-2.8Z" />
    </svg>
  );
}

export function LogOut({ className = "", ...props }: IconProps) {
  return (
    <svg {...base(props)} className={className}>
      <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}
