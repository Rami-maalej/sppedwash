"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import {
  computeOpenStatus,
  normalizeOpeningHours,
  scheduleFromSettings,
  type OpenStatus,
  type ScheduleDay,
} from "@/lib/hours";

type Labels = {
  open: string;
  closed: string;
  until: string;
  opensAt: string;
  loading: string;
  days: Record<string, string>;
};

type StatusPayload = {
  status: OpenStatus;
  schedule: ScheduleDay[];
};

const fallbackSettings = normalizeOpeningHours(siteConfig.openingHours, siteConfig.closedDays);

function localPayload(): StatusPayload {
  return {
    status: computeOpenStatus(fallbackSettings.openingHours),
    schedule: scheduleFromSettings(fallbackSettings.openingHours),
  };
}

function useLiveStatus() {
  const [payload, setPayload] = useState<StatusPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const res = await fetch("/api/status", { cache: "no-store" });
        if (!res.ok) throw new Error("status failed");
        const data = (await res.json()) as StatusPayload;
        if (!cancelled) setPayload(data);
      } catch {
        if (!cancelled) setPayload(localPayload());
      }
    };
    void refresh();
    const timer = setInterval(refresh, 60_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return payload;
}

export function statusText(status: OpenStatus, labels: Labels): string {
  if (status.open && status.closesAt) {
    return `${labels.open} · ${labels.until} ${status.closesAt}`;
  }
  if (status.nextOpen) {
    const day = labels.days[status.nextOpen.dayKey] ?? status.nextOpen.dayKey;
    return status.nextOpen.today
      ? `${labels.closed} · ${labels.opensAt} ${status.nextOpen.time}`
      : `${labels.closed} · ${labels.opensAt} ${day} ${status.nextOpen.time}`;
  }
  return labels.closed;
}

export function LiveStatus({ labels, className = "" }: { labels: Labels; className?: string }) {
  const payload = useLiveStatus();

  if (!payload) {
    return (
      <span
        className={`inline-flex min-h-9 items-center gap-2.5 rounded-ui border border-ink/10 bg-white px-3.5 text-xs font-semibold text-muted ${className}`}
        aria-live="polite"
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-ink/25" aria-hidden="true" />
        {labels.loading}
      </span>
    );
  }

  const { status } = payload;
  return (
    <span
      className={`inline-flex min-h-9 items-center gap-2.5 rounded-ui border px-3.5 text-xs font-semibold ${
        status.open
          ? "border-emerald-700/20 bg-emerald-50 text-emerald-900"
          : "border-ink/10 bg-white text-ink"
      } ${className}`}
      aria-live="polite"
    >
      <span
        className={`status-dot ${status.open ? "status-dot--open" : "status-dot--closed"}`}
        aria-hidden="true"
      />
      <span className="tnum">{statusText(status, labels)}</span>
    </span>
  );
}

export function HoursPanel({
  labels,
  className = "",
}: {
  labels: Labels & { todayLabel: string; closedDay: string };
  className?: string;
}) {
  const payload = useLiveStatus();
  const todayKey = payload?.status.todayKey ?? "";
  const schedule = payload?.schedule ?? scheduleFromSettings(fallbackSettings.openingHours);

  return (
    <div className={className}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <LiveStatus labels={labels} />
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <caption className="sr-only">{labels.todayLabel}</caption>
          <tbody>
            {schedule.map(({ dayKey, hours }) => {
              const today = todayKey !== "" && dayKey === todayKey;
              return (
                <tr
                  key={dayKey}
                  className={`border-b border-line last:border-b-0 ${
                    today ? "bg-accent-soft" : ""
                  }`}
                >
                  <th
                    scope="row"
                    className={`px-5 py-3.5 text-start font-semibold ${
                      today ? "text-accent" : "text-ink"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {labels.days[dayKey]}
                      {today ? (
                        <span className="rounded-ui bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
                          {labels.todayLabel}
                        </span>
                      ) : null}
                    </span>
                  </th>
                  <td
                    className={`px-5 py-3.5 text-end tnum ${
                      hours ? "font-medium text-ink" : "text-muted"
                    }`}
                  >
                    {hours ? (
                      <span dir="ltr">
                        {hours.open} – {hours.close}
                      </span>
                    ) : (
                      labels.closedDay
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
