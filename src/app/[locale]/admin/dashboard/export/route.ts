import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/auth/guards";

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireRole(locale, ["admin"]);
  const admin = createAdminClient();
  const { data: washes } = await admin
    .from("washes")
    .select("id,created_at,is_free,voided_at,customer_id,service_id,staff_id")
    .order("created_at", { ascending: false })
    .limit(1000);

  const header = ["id", "created_at", "is_free", "voided_at", "customer_id", "service_id", "staff_id"];
  const rows = (washes ?? []).map((w) => header.map((k) => String((w as Record<string, unknown>)[k] ?? "")).map((v) => `"${v.replace(/"/g, '""')}"`).join(","));
  const csv = [header.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=washes.csv",
    },
  });
}
