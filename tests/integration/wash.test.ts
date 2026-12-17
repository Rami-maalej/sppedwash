import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_TEST_URL;
const anon = process.env.SUPABASE_TEST_ANON_KEY;
const service = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
const canRun = Boolean(url && anon && service);
const describeWash = canRun ? describe : describe.skip;

describeWash("wash loyalty (Phase 6)", () => {
  const admin = createClient(url!, service!, { auth: { autoRefreshToken: false, persistSession: false } });

  let staffId: string;
  let customerId: string;
  let serviceId: string;
  const bookingIds: string[] = [];

  async function createUser(role: "customer" | "staff" | "admin") {
    const email = `${role}+${Date.now()}+${Math.random().toString(16).slice(2)}@test.local`;
    const { data, error } = await admin.auth.admin.createUser({ email, password: "Pass1234!", email_confirm: true });
    if (error || !data.user) throw error ?? new Error("no user");
    const phone = `+216${Math.floor(20000000 + Math.random() * 79999999)}`;
    await admin.from("profiles").upsert({ id: data.user.id, full_name: role, phone, role, locale: "fr" });
    await admin.from("customer_cards").upsert({ customer_id: data.user.id, paid_washes_in_cycle: 0 });
    return data.user.id;
  }

  async function createBooking() {
    const starts = new Date();
    const ends = new Date(starts.getTime() + 30 * 60000);
    const { data, error } = await admin
      .from("bookings")
      .insert({ customer_id: customerId, service_id: serviceId, starts_at: starts.toISOString(), ends_at: ends.toISOString(), status: "in_progress" })
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("no booking");
    bookingIds.push(data.id);
    return data.id;
  }

  async function complete(bookingId: string, key: string) {
    const { data, error } = await admin.rpc("complete_wash", {
      p_staff_id: staffId,
      p_customer_id: customerId,
      p_booking_id: bookingId,
      p_idempotency_key: key,
    });
    if (error) throw error;
    return data as { ok: boolean; skipped: boolean; wash_id: string | null; is_free: boolean | null; counter_after: number | null };
  }

  async function counter() {
    const { data } = await admin.from("customer_cards").select("paid_washes_in_cycle").eq("customer_id", customerId).single();
    return data?.paid_washes_in_cycle as number;
  }

  beforeAll(async () => {
    staffId = await createUser("staff");
    customerId = await createUser("customer");
    const { data: svc } = await admin.from("services").select("id").limit(1).single();
    serviceId = svc!.id;
  });

  afterAll(async () => {
    if (!canRun) return;
    await admin.from("washes").delete().in("customer_id", [customerId]);
    await admin.from("bookings").delete().in("customer_id", [customerId]);
    await admin.from("vehicles").delete().in("customer_id", [customerId]);
    await admin.from("customer_cards").delete().in("customer_id", [customerId]);
    await admin.from("profiles").delete().in("id", [customerId, staffId]);
    await admin.auth.admin.deleteUser(customerId).catch(() => {});
    await admin.auth.admin.deleteUser(staffId).catch(() => {});
  });

  it("records washes 1-5 as paid and 6th as free, then restarts cycle (7th paid)", async () => {
    // washes 1-5
    for (let i = 1; i <= 5; i++) {
      const b = await createBooking();
      const r = await complete(b, `k${i}`);
      expect(r.skipped).toBe(false);
      expect(r.is_free).toBe(false);
      expect(r.counter_after).toBe(i);
    }
    expect(await counter()).toBe(5);

    // 6th is free, cycle resets
    const b6 = await createBooking();
    const r6 = await complete(b6, "k6");
    expect(r6.is_free).toBe(true);
    expect(r6.counter_after).toBe(0);
    expect(await counter()).toBe(0);

    // 7th is paid again
    const b7 = await createBooking();
    const r7 = await complete(b7, "k7");
    expect(r7.is_free).toBe(false);
    expect(r7.counter_after).toBe(1);
    expect(await counter()).toBe(1);
  });

  it("double tap (same idempotency key) records one wash", async () => {
    const before = await counter();
    const b = await createBooking();
    const r1 = await complete(b, "double-key");
    const r2 = await complete(b, "double-key");
    expect(r1.skipped).toBe(false);
    expect(r2.skipped).toBe(true);
    expect(await counter()).toBe(before + 1);

    const { data: washes } = await admin.from("washes").select("id").eq("idempotency_key", "double-key");
    expect(washes?.length).toBe(1);
  });

  it("void recalculates counter", async () => {
    // create a fresh customer for clean void test
    const cust2 = await createUser("customer");
    const b1 = (await admin.from("bookings").insert({ customer_id: cust2, service_id: serviceId, starts_at: new Date().toISOString(), ends_at: new Date(Date.now()+1800000).toISOString(), status: "in_progress" }).select("id").single()).data!.id;
    const b2 = (await admin.from("bookings").insert({ customer_id: cust2, service_id: serviceId, starts_at: new Date().toISOString(), ends_at: new Date(Date.now()+1800000).toISOString(), status: "in_progress" }).select("id").single()).data!.id;

    const r1 = (await admin.rpc("complete_wash", { p_staff_id: staffId, p_customer_id: cust2, p_booking_id: b1, p_idempotency_key: `v1-${cust2}` })).data;
    await admin.rpc("complete_wash", { p_staff_id: staffId, p_customer_id: cust2, p_booking_id: b2, p_idempotency_key: `v2-${cust2}` });

    const { data: cardMid } = await admin.from("customer_cards").select("paid_washes_in_cycle").eq("customer_id", cust2).single();
    expect(cardMid?.paid_washes_in_cycle).toBe(2);

    // void the first wash
    const { error: voidErr } = await admin.rpc("void_wash", { p_wash_id: r1.wash_id });
    expect(voidErr).toBeNull();

    const { data: cardAfter } = await admin.from("customer_cards").select("paid_washes_in_cycle").eq("customer_id", cust2).single();
    expect(cardAfter?.paid_washes_in_cycle).toBe(1);

    // cleanup
    await admin.from("washes").delete().eq("customer_id", cust2);
    await admin.from("bookings").delete().eq("customer_id", cust2);
    await admin.from("customer_cards").delete().eq("customer_id", cust2);
    await admin.from("profiles").delete().eq("id", cust2);
    await admin.auth.admin.deleteUser(cust2).catch(() => {});
  });

  it("unauthorized (anon) cannot call complete_wash/void_wash", async () => {
    const anonClient = createClient(url!, anon!);
    const b = await createBooking();
    const { error } = await anonClient.rpc("complete_wash", {
      p_staff_id: staffId,
      p_customer_id: customerId,
      p_booking_id: b,
      p_idempotency_key: "unauth",
    });
    expect(error).not.toBeNull();

    const { error: vErr } = await anonClient.rpc("void_wash", { p_wash_id: "00000000-0000-0000-0000-000000000000" });
    expect(vErr).not.toBeNull();
  });
});
