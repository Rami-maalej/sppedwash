export type OpeningHours = Record<string, { open: string; close: string } | null>;

export type Slot = { startsAt: string; endsAt: string; available: boolean };

function parseHHMM(value: string): number {
  const [h, m] = value.split(":").map((n) => Number(n));
  return h * 60 + m;
}

function toIsoDateInTunis(date: Date): string {
  // Build YYYY-MM-DD in Africa/Tunis
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Tunis",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function tunisDayKey(dateStr: string): string {
  // dateStr is YYYY-MM-DD; return weekday name lower-case in English as stored.
  const d = new Date(`${dateStr}T12:00:00Z`); // noon UTC avoids DST edge issues for weekday name
  return new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Africa/Tunis" })
    .format(d)
    .toLowerCase();
}

export function computeSlots(params: {
  date: string; // YYYY-MM-DD
  durationMin: number;
  washBays: number;
  openingHours: OpeningHours;
  closedDays: string[];
  existing: { starts_at: string; ends_at: string }[];
  now?: Date;
}): Slot[] {
  const { date, durationMin, washBays, openingHours, closedDays, existing, now = new Date() } = params;
  const dayKey = tunisDayKey(date);
  if (closedDays.map((d) => d.toLowerCase()).includes(dayKey)) return [];
  const hours = openingHours[dayKey];
  if (!hours) return [];

  const openMin = parseHHMM(hours.open);
  const closeMin = parseHHMM(hours.close);
  if (!(closeMin > openMin) || durationMin <= 0) return [];

  // Build slots as UTC instants representing Africa/Tunis local time.
  // Tunisia has no DST (UTC+1 fixed). Simple and safe.
  const slots: Slot[] = [];
  for (let startMin = openMin; startMin + durationMin <= closeMin; startMin += 30) {
    const endMin = startMin + durationMin;
    const hh = String(Math.floor(startMin / 60)).padStart(2, "0");
    const mm = String(startMin % 60).padStart(2, "0");
    const eh = String(Math.floor(endMin / 60)).padStart(2, "0");
    const em = String(endMin % 60).padStart(2, "0");
    // Africa/Tunis is UTC+1, no DST.
    const startsAt = new Date(`${date}T${hh}:${mm}:00+01:00`).toISOString();
    const endsAt = new Date(`${date}T${eh}:${em}:00+01:00`).toISOString();

    const startDate = new Date(startsAt);
    if (startDate <= now) {
      slots.push({ startsAt, endsAt, available: false });
      continue;
    }

    const overlap = existing.filter((b) => {
      const bs = new Date(b.starts_at).getTime();
      const be = new Date(b.ends_at).getTime();
      const ss = startDate.getTime();
      const se = new Date(endsAt).getTime();
      return bs < se && be > ss;
    }).length;

    slots.push({ startsAt, endsAt, available: overlap < washBays });
  }
  return slots;
}

export function todayInTunis(now = new Date()): string {
  return toIsoDateInTunis(now);
}
