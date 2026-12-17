import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schema = readFileSync("supabase/migrations/20261214120000_phase2_schema.sql", "utf8");
const rls = readFileSync("supabase/migrations/20261214120010_phase2_rls.sql", "utf8");
const seed = readFileSync("supabase/migrations/20261214120020_phase2_seed.sql", "utf8");

describe("phase 2 migrations", () => {
  it("defines required tables", () => {
    for (const table of [
      "public.profiles",
      "public.customer_cards",
      "public.vehicles",
      "public.services",
      "public.bookings",
      "public.washes",
      "public.shop_settings",
      "public.sms_messages",
    ]) {
      expect(schema).toContain(`create table if not exists ${table}`);
    }
  });

  it("enables RLS on every table", () => {
    for (const table of [
      "profiles",
      "customer_cards",
      "vehicles",
      "services",
      "bookings",
      "washes",
      "shop_settings",
      "sms_messages",
    ]) {
      expect(rls).toContain(`alter table public.${table} enable row level security;`);
    }
  });

  it("protects role and loyalty counter changes", () => {
    expect(schema).toContain("Users cannot change their own role");
    expect(schema).toContain("Only staff or admin can update customer cards");
    expect(rls).toContain('with check (id = auth.uid() and role = \'customer\')');
    expect(rls).toContain("washes_insert_staff");
    expect(rls).toContain("public.is_staff_or_admin() and staff_id = auth.uid()");
  });

  it("seeds default settings and services", () => {
    expect(seed).toContain("insert into public.shop_settings");
    expect(seed).toContain("loyalty_threshold");
    expect(seed).toContain("Lavage extérieur");
  });
});
