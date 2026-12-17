import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerIdFromCookie } from "@/lib/checkin";

export type AppRole = "customer" | "staff" | "admin";

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();

  if (user) {
    const { data: profile } = await admin
      .from("profiles")
      .select("id, full_name, phone, role, locale")
      .eq("id", user.id)
      .maybeSingle();
    return { user, profile, supabase };
  }

  // Cookie-based customer check-in (no OTP).
  const customerId = await getCustomerIdFromCookie();
  if (!customerId) return { user: null, profile: null, supabase };

  const { data: profile } = await admin
    .from("profiles")
    .select("id, full_name, phone, role, locale")
    .eq("id", customerId)
    .maybeSingle();

  const fakeUser = profile ? { id: profile.id, phone: profile.phone } as { id: string; phone?: string } : null;
  return { user: fakeUser as unknown as typeof user, profile, supabase };
}

export async function requireUser(locale: string) {
  const { user, profile } = await getCurrentProfile();
  if (!user) redirect(`/${locale}/login`);
  return { user, profile };
}

export async function requireRole(locale: string, roles: AppRole[]) {
  const { user, profile } = await requireUser(locale);
  const role = (profile?.role as AppRole | undefined) ?? "customer";
  if (!roles.includes(role)) redirect(`/${locale}/dashboard`);
  return { user, profile, role };
}
