import { siteConfig } from "@/config/site";

export type DayHours = { open: string; close: string } | null;
export type OpeningHours = Record<string, DayHours>;

export const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type DayKey = (typeof DAY_KEYS)[number];

export type ScheduleDay = {
  dayKey: DayKey;
  hours: DayHours;
};

export type OpenStatus = {
  open: boolean;
  todayKey: DayKey;
  todayHours: DayHours;
  closesAt: string | null;
  nextOpen: { dayKey: DayKey; time: string; today: boolean } | null;
};

export function normalizeOpeningHours(
  raw: unknown,
  closedDays: unknown,
): { openingHours: OpeningHours; closedDays: DayKey[] } {
  const fallback = siteConfig.openingHours as unknown as OpeningHours;
  const source =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : (fallback as unknown as Record<string, unknown>);
  const closedRaw = Array.isArray(closedDays)
    ? closedDays
    : closedDays && typeof closedDays === "object"
      ? Object.values(closedDays as Record<string, unknown>)
      : siteConfig.closedDays;

  const closed = new Set(
    closedRaw
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim().toLowerCase()),
  );

  const openingHours: OpeningHours = {};
  for (const key of DAY_KEYS) {
    const value = source[key];
    if (closed.has(key) || !value || typeof value !== "object") {
      openingHours[key] = null;
      continue;
    }
    const open = typeof (value as Record<string, unknown>).open === "string" ? String((value as Record<string, unknown>).open) : "";
    const close = typeof (value as Record<string, unknown>).close === "string" ? String((value as Record<string, unknown>).close) : "";
    if (!/^\d{2}:\d{2}$/.test(open) || !/^\d{2}:\d{2}$/.test(close) || open >= close) {
      openingHours[key] = null;
    } else {
      openingHours[key] = { open, close };
    }
  }

  return { openingHours, closedDays: DAY_KEYS.filter((key) => openingHours[key] === null) };
}

export function scheduleFromSettings(openingHours: OpeningHours): ScheduleDay[] {
  return DAY_KEYS.map((dayKey) => ({ dayKey, hours: openingHours[dayKey] ?? null }));
}

function parseHHMM(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export function getTunisClock(now = new Date()): { dayKey: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: siteConfig.timezone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const weekday = (parts.find((p) => p.type === "weekday")?.value ?? "Monday").toLowerCase() as DayKey;
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return { dayKey: DAY_KEYS.includes(weekday) ? weekday : "monday", minutes: hour * 60 + minute };
}

export function computeOpenStatus(
  openingHours: OpeningHours,
  now = new Date(),
): OpenStatus {
  const { dayKey, minutes } = getTunisClock(now);
  const todayHours = openingHours[dayKey] ?? null;
  const todayIndex = DAY_KEYS.indexOf(dayKey);

  if (todayHours) {
    const openMin = parseHHMM(todayHours.open);
    const closeMin = parseHHMM(todayHours.close);
    if (minutes >= openMin && minutes < closeMin) {
      return { open: true, todayKey: dayKey, todayHours, closesAt: todayHours.close, nextOpen: null };
    }
    if (minutes < openMin) {
      return {
        open: false,
        todayKey: dayKey,
        todayHours,
        closesAt: null,
        nextOpen: { dayKey, time: todayHours.open, today: true },
      };
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const idx = (todayIndex + offset) % 7;
    const key = DAY_KEYS[idx];
    const hours = openingHours[key];
    if (hours) {
      return {
        open: false,
        todayKey: dayKey,
        todayHours,
        closesAt: null,
        nextOpen: { dayKey: key, time: hours.open, today: false },
      };
    }
  }

  return { open: false, todayKey: dayKey, todayHours, closesAt: null, nextOpen: null };
}
