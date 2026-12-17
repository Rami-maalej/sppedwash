"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSmsConfig } from "@/lib/env";
import { renderSmsTemplate, type SmsLocale } from "@/lib/sms";
import { enqueueAndSendSms } from "@/lib/sms/service";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  phone: z.string().regex(/^\+216\d{8}$/, "Phone must be in +216XXXXXXXX format"),
  locale: z.enum(["fr", "ar"]),
  type: z.enum(["verification_code", "booking_confirmed", "car_ready", "free_wash_earned"]),
});

export type SendTestSmsState = { ok: boolean; message: string };

async function isAuthorized(): Promise<boolean> {
  const config = getSmsConfig();
  if (config.allowUnauthedTest) return true;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let userId = user?.id;
  if (!userId) {
    const { getCustomerIdFromCookie } = await import("@/lib/checkin");
    userId = (await getCustomerIdFromCookie()) ?? undefined;
  }
  if (!userId) return false;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  return profile?.role === "admin" || profile?.role === "staff";
}

function buildBody(type: z.infer<typeof schema>["type"], locale: SmsLocale): string {
  switch (type) {
    case "verification_code":
      return renderSmsTemplate("verificationCode", locale, { code: "123456" });
    case "booking_confirmed":
      return renderSmsTemplate("bookingConfirmed", locale, { date: "15/06", time: "10:00" });
    case "car_ready":
      return renderSmsTemplate("carReady", locale, {});
    case "free_wash_earned":
      return renderSmsTemplate("freeWashEarned", locale, {});
  }
}

export async function sendTestSmsAction(_prev: SendTestSmsState, formData: FormData): Promise<SendTestSmsState> {
  try {
    if (!(await isAuthorized())) {
      return { ok: false, message: "Unauthorized. Admin/staff login required (or set SMS_ALLOW_UNAUTHED_TEST=true in dev)." };
    }

    const parsed = schema.safeParse({
      phone: formData.get("phone"),
      locale: formData.get("locale"),
      type: formData.get("type"),
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    const body = buildBody(parsed.data.type, parsed.data.locale);
    const dedupeKey = `test:${parsed.data.type}:${parsed.data.locale}:${parsed.data.phone}:${Date.now()}`;

    const result = await enqueueAndSendSms({
      to: parsed.data.phone,
      body,
      type: "test",
      dedupeKey,
    });

    if (!result.ok) {
      return { ok: false, message: `SMS failed: ${result.error ?? "unknown error"}` };
    }

    revalidatePath("/");
    return { ok: true, message: `SMS sent (${parsed.data.locale}, ${parsed.data.type}). Gateway id: ${result.gatewayId ?? "n/a"}` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unexpected error" };
  }
}
