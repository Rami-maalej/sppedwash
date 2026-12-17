import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_TEST_URL;
const anonKey = process.env.SUPABASE_TEST_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;

const canRun = Boolean(url && anonKey && serviceRoleKey);
const describeRls = canRun ? describe : describe.skip;

describeRls("RLS policies", () => {
  const admin = createClient(url!, serviceRoleKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let customerA: { id: string; email: string; token: string };
  let customerB: { id: string; email: string; token: string };
  let staff: { id: string; email: string; token: string };
  let serviceId: string;
  let cardBId: string;

  const email = (name: string) =>
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}+${Date.now()}@example.com`;
  const password = "Test-password-123!";

  async function createUserWithProfile(role: "customer" | "staff" | "admin", name: string) {
    const mail = email(name);
    const { data, error } = await admin.auth.admin.createUser({
      email: mail,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw error ?? new Error("user not created");
    const userId = data.user.id;
    const phone = `+216${Math.floor(10000000 + Math.random() * 89999999)}`;

    const { error: profileError } = await admin.from("profiles").upsert({
      id: userId,
      full_name: name,
      phone,
      role,
      locale: "fr",
    });
    if (profileError) throw profileError;

    const { error: cardError } = await admin.from("customer_cards").upsert({
      customer_id: userId,
      paid_washes_in_cycle: 1,
    });
    if (cardError) throw cardError;

    const userClient = createClient(url!, anonKey!);
    const { data: signIn, error: signInError } = await userClient.auth.signInWithPassword({
      email: mail,
      password,
    });
    if (signInError || !signIn.session) throw signInError ?? new Error("sign-in failed");

    return { id: userId, email: mail, token: signIn.session.access_token };
  }

  beforeAll(async () => {
    customerA = await createUserWithProfile("customer", "Customer A");
    customerB = await createUserWithProfile("customer", "Customer B");
    staff = await createUserWithProfile("staff", "Staff");

    const { data: service, error } = await admin
      .from("services")
      .select("id")
      .limit(1)
      .single();
    if (error || !service) throw error ?? new Error("no service");
    serviceId = service.id;

    const { data: cardB, error: cardErr } = await admin
      .from("customer_cards")
      .select("id")
      .eq("customer_id", customerB.id)
      .single();
    if (cardErr || !cardB) throw cardErr ?? new Error("card B missing");
    cardBId = cardB.id;
  });

  afterAll(async () => {
    // best-effort cleanup (wash rows restrict user deletion, so remove them first)
    if (!canRun) return;
    const ids = [customerA?.id, customerB?.id, staff?.id].filter(Boolean) as string[];
    if (ids.length === 0) return;
    await admin.from("washes").delete().in("staff_id", ids);
    await admin.from("washes").delete().in("customer_id", ids);
    await admin.from("bookings").delete().in("customer_id", ids);
    await admin.from("vehicles").delete().in("customer_id", ids);
    await admin.from("customer_cards").delete().in("customer_id", ids);
    for (const id of ids) {
      await admin.auth.admin.deleteUser(id);
    }
  });

  it("customer cannot read another customer's profile", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${customerA.token}` } },
    });
    const { data, error } = await client
      .from("profiles")
      .select("id")
      .eq("id", customerB.id);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("customer cannot read another customer's card", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${customerA.token}` } },
    });
    const { data, error } = await client
      .from("customer_cards")
      .select("id,customer_id,paid_washes_in_cycle")
      .eq("customer_id", customerB.id);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("customer cannot insert a wash", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${customerA.token}` } },
    });
    const { error } = await client.from("washes").insert({
      customer_id: customerA.id,
      service_id: serviceId,
      staff_id: customerA.id,
      is_free: false,
      idempotency_key: `test-${Date.now()}-a`,
    });

    expect(error).not.toBeNull();
  });

  it("customer cannot change their own loyalty counter", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${customerA.token}` } },
    });
    const { data: ownCard } = await admin
      .from("customer_cards")
      .select("id,paid_washes_in_cycle")
      .eq("customer_id", customerA.id)
      .single();

    const { data, error } = await client
      .from("customer_cards")
      .update({ paid_washes_in_cycle: 5 })
      .eq("id", ownCard!.id)
      .select();

    expect(error).toBeNull(); // RLS filters the row out: no update allowed
    expect(data).toEqual([]);

    const { data: after } = await admin
      .from("customer_cards")
      .select("paid_washes_in_cycle")
      .eq("id", ownCard!.id)
      .single();
    expect(after?.paid_washes_in_cycle).toBe(1);
  });

  it("customer cannot change another customer's counter", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${customerA.token}` } },
    });
    const { data, error } = await client
      .from("customer_cards")
      .update({ paid_washes_in_cycle: 0 })
      .eq("id", cardBId)
      .select();

    expect(error).toBeNull();
    expect(data).toEqual([]);
    const { data: after } = await admin
      .from("customer_cards")
      .select("paid_washes_in_cycle")
      .eq("id", cardBId)
      .single();
    expect(after?.paid_washes_in_cycle).toBe(1);
  });

  it("customer cannot change their own role", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${customerA.token}` } },
    });
    const { error } = await client
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", customerA.id)
      .select();

    expect(error).not.toBeNull();

    const { data: after } = await admin
      .from("profiles")
      .select("role")
      .eq("id", customerA.id)
      .single();
    expect(after?.role).toBe("customer");
  });

  it("staff can insert a wash", async () => {
    const client = createClient(url!, anonKey!, {
      global: { headers: { Authorization: `Bearer ${staff.token}` } },
    });
    const { error } = await client.from("washes").insert({
      customer_id: customerA.id,
      service_id: serviceId,
      staff_id: staff.id,
      is_free: false,
      idempotency_key: `test-${Date.now()}-staff`,
    });

    expect(error).toBeNull();
  });
});
