import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  let database: string = "skipped";
  if (url && serviceKey) {
    try {
      const res = await fetch(`${url}/rest/v1/services?select=id&limit=1`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        cache: "no-store",
      });
      database = res.ok ? "ok" : `error ${res.status}`;
    } catch {
      database = "unreachable";
    }
  }

  const ok = Boolean(url && anonKey && serviceKey) && database === "ok";
  return NextResponse.json(
    {
      ok,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: Boolean(url),
        NEXT_PUBLIC_SUPABASE_ANON_KEY: Boolean(anonKey),
        SUPABASE_SERVICE_ROLE_KEY: Boolean(serviceKey),
        SMS_PROVIDER: process.env.SMS_PROVIDER ?? "console",
      },
      database,
    },
    { status: ok ? 200 : 503 },
  );
}
