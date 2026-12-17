"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { setCustomerCookie } from "@/lib/checkin";

const schema = z.object({
  locale: z.enum(["fr", "ar"]),
  phone: z.string().regex(/^\+216\d{8}$/),
  name: z.string().max(60).optional().default(""),
  next: z.string().optional(),
});

export type LoginState = { ok: boolean; message: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const locale = (String(formData.get("locale") ?? "fr") as "fr" | "ar");
  const parsed = schema.safeParse({
    locale,
    phone: String(formData.get("phone") ?? "").trim(),
    name: String(formData.get("name") ?? "").trim(),
    next: String(formData.get("next") ?? "").trim() || undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: locale === "ar" ? "رقم غير صالح (+216XXXXXXXX)" : "Numéro invalide (+216XXXXXXXX)" };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin.from("profiles").select("id").eq("phone", parsed.data.phone).maybeSingle();
  let customerId = existing?.id;

  if (!customerId) {
    const { data: created, error } = await admin.auth.admin.createUser({
      phone: parsed.data.phone,
      phone_confirm: true,
      user_metadata: { full_name: parsed.data.name, locale: parsed.data.locale },
    });
    if (error || !created.user) {
      const { data: p2 } = await admin.from("profiles").select("id").eq("phone", parsed.data.phone).maybeSingle();
      if (!p2) return { ok: false, message: error?.message ?? "Error" };
      customerId = p2.id;
    } else {
      customerId = created.user.id;
      await admin.from("profiles").upsert({ id: customerId, phone: parsed.data.phone, full_name: parsed.data.name ?? "", role: "customer", locale: parsed.data.locale }, { onConflict: "id" });
      await admin.from("customer_cards").upsert({ customer_id: customerId }, { onConflict: "customer_id" });
    }
  }

  await setCustomerCookie(customerId!);
  const nextRaw = parsed.data.next;
  const next =
    nextRaw &&
    nextRaw.startsWith(`/${parsed.data.locale}/`) &&
    !nextRaw.includes("//") &&
    !nextRaw.includes("\\")
      ? nextRaw
      : `/${parsed.data.locale}/dashboard`;
  redirect(next);
}
