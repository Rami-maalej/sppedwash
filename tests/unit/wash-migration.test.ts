import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const sql = readFileSync(join(root, "supabase/migrations/20261214123000_phase6_wash.sql"), "utf8");

describe("phase 6 wash migration", () => {
  it("defines complete_wash and checks staff role", () => {
    expect(sql).toMatch(/create or replace function public\.complete_wash/i);
    expect(sql).toMatch(/is_staff_or_admin\(\)/);
    expect(sql).toMatch(/for update/);
  });

  it("is idempotent by idempotency_key", () => {
    expect(sql).toMatch(/idempotency_key/);
    expect(sql).toMatch(/skipped/);
  });

  it("implements 5 paid then 6th free then reset", () => {
    expect(sql).toMatch(/v_counter\s*>=\s*5/);
    expect(sql).toMatch(/paid_washes_in_cycle\s*=\s*0/);
    expect(sql).toMatch(/paid_washes_in_cycle\s*=\s*v_counter \+ 1/);
  });

  it("defines void and recalculation", () => {
    expect(sql).toMatch(/create or replace function public\.void_wash/i);
    expect(sql).toMatch(/recalc_customer_counter/);
    expect(sql).toMatch(/Only admin can void washes/);
  });
});
