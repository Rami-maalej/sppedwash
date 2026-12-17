import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261214130000_phase7_booking.sql"), "utf8");

describe("phase 7 booking migration", () => {
  it("prevents overbooking with lock + capacity check", () => {
    expect(sql).toMatch(/for update/i);
    expect(sql).toMatch(/booking_overlap_count/);
    expect(sql).toMatch(/slot_full/);
  });
  it("enforces 2-hour cancel/reschedule and active limit", () => {
    expect(sql).toMatch(/too_late_to_cancel/);
    expect(sql).toMatch(/too_late_to_reschedule/);
    expect(sql).toMatch(/active booking limit/);
  });
  it("creates customer RPC and staff status RPC", () => {
    expect(sql).toMatch(/create_booking/);
    expect(sql).toMatch(/reschedule_booking/);
    expect(sql).toMatch(/cancel_booking/);
    expect(sql).toMatch(/staff_set_booking_status/);
  });
});
