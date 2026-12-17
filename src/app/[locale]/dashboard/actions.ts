"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { clearCustomerCookie } from "@/lib/checkin";

export async function logoutAction(formData: FormData) {
  const locale = String(formData.get("locale") ?? "fr");
  const supabase = await createClient();
  await supabase.auth.signOut();
  await clearCustomerCookie();
  redirect(`/${locale}/login`);
}
