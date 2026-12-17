import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_TEST_URL;
const anon = process.env.SUPABASE_TEST_ANON_KEY;
const service = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
const canRun = Boolean(url && anon && service);
const d = canRun ? describe : describe.skip;

d("booking overbooking (Phase 7)", () => {
  const admin = createClient(url!, service!, { auth: { autoRefreshToken: false, persistSession: false } });
  let customerId: string; let vehicleId: string; let serviceId: string; let startsAt: string;

  beforeAll(async () => {
    const email = `book+${Date.now()}@test.local`;
    const { data } = await admin.auth.admin.createUser({ email, password: "Pass1234!", email_confirm: true });
    customerId = data!.user!.id;
    const phone = `+216${Math.floor(20000000 + Math.random() * 79999999)}`;
    await admin.from("profiles").upsert({ id: customerId, full_name: "Booker", phone, role: "customer", locale: "fr" });
    const { data: v } = await admin.from("vehicles").insert({ customer_id: customerId, plate: "TUN-TEST", model: "Test" }).select("id").single();
    vehicleId = v!.id;
    const { data: svc } = await admin.from("services").select("id").limit(1).single();
    serviceId = svc!.id;
    // make bays 1 to force contention
    await admin.from("shop_settings").upsert({ id: 1, wash_bays: 1, opening_hours: {}, closed_days: [], loyalty_threshold: 5 });
    startsAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  });

  afterAll(async () => {
    if (!canRun) return;
    await admin.from("bookings").delete().eq("customer_id", customerId);
    await admin.from("vehicles").delete().eq("customer_id", customerId);
    await admin.from("profiles").delete().eq("id", customerId);
    await admin.auth.admin.deleteUser(customerId).catch(() => {});
    await admin.from("shop_settings").upsert({ id: 1, wash_bays: 2 });
  });

  it("two simultaneous requests for last slot produce one booking", async () => {
    const mk = () => admin.rpc("create_booking", { p_customer_id: customerId, p_vehicle_id: vehicleId, p_service_id: serviceId, p_starts_at: startsAt });
    const [a, b] = await Promise.all([mk(), mk()]);
    const successes = [a, b].filter((r) => !r.error).length;
    const failures = [a, b].filter((r) => r.error).length;
    expect(successes).toBe(1);
    expect(failures).toBe(1);

    const { data: rows } = await admin.from("bookings").select("id").eq("customer_id", customerId).eq("starts_at", startsAt).not("status","in","(cancelled,no_show)");
    expect((rows ?? []).length).toBe(1);
  });
});
