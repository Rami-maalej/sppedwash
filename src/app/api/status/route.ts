import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import {
  computeOpenStatus,
  normalizeOpeningHours,
  scheduleFromSettings,
  type OpeningHours,
} from "@/lib/hours";

async function loadSettings(): Promise<{ openingHours: OpeningHours; closedDays: string[] }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    try {
      const res = await fetch(
        `${url}/rest/v1/shop_settings?select=opening_hours,closed_days&id=eq.1`,
        {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
          cache: "no-store",
        },
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<{ opening_hours?: unknown; closed_days?: unknown }>;
        const row = rows[0];
        if (row) {
          const normalized = normalizeOpeningHours(row.opening_hours, row.closed_days);
          return { openingHours: normalized.openingHours, closedDays: normalized.closedDays };
        }
      }
    } catch {
      // fall through to local defaults
    }
  }
  const fallback = normalizeOpeningHours(siteConfig.openingHours, siteConfig.closedDays);
  return { openingHours: fallback.openingHours, closedDays: fallback.closedDays };
}

export async function GET() {
  const { openingHours } = await loadSettings();
  const status = computeOpenStatus(openingHours);
  return NextResponse.json(
    {
      status,
      schedule: scheduleFromSettings(openingHours),
      updatedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
