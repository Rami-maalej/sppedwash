import { Sparkle } from "@/components/icons";

export function LoyaltySlots({
  count,
  freeLabel,
  className = "",
}: {
  count: number;
  freeLabel: string;
  className?: string;
}) {
  const paid = Math.max(0, Math.min(5, count));
  return (
    <div className={`grid grid-cols-6 gap-1.5 sm:gap-2 ${className}`}>
      {Array.from({ length: 6 }).map((_, i) => {
        const sixth = i === 5;
        const filled = i < paid;
        if (sixth) {
          return (
            <div
              key={i}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-ui border border-accent bg-accent text-white"
              aria-label={freeLabel}
            >
              <Sparkle size={15} />
              <span className="px-1 text-center text-[8px] font-bold uppercase leading-none tracking-wide sm:text-[9px]">
                {freeLabel}
              </span>
            </div>
          );
        }
        return (
          <div
            key={i}
            className={`flex aspect-square items-center justify-center rounded-ui border text-sm font-bold ${
              filled
                ? "border-accent bg-accent text-white"
                : "border-ink/15 bg-paper text-muted"
            }`}
          >
            {filled ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            ) : (
              <span className="tnum">{i + 1}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
