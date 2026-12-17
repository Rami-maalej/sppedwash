import { describe, expect, it } from "vitest";
import { computeSlots } from "@/lib/booking/slots";

const openingHours = {
  monday: { open: "08:00", close: "10:00" },
  tuesday: { open: "08:00", close: "10:00" },
  wednesday: { open: "08:00", close: "10:00" },
  thursday: { open: "08:00", close: "10:00" },
  friday: { open: "08:00", close: "10:00" },
  saturday: { open: "08:00", close: "10:00" },
  sunday: null,
};

describe("computeSlots", () => {
  it("returns no slots on closed day", () => {
    const slots = computeSlots({
      date: "2026-12-13", // Sunday
      durationMin: 30,
      washBays: 1,
      openingHours,
      closedDays: ["sunday"],
      existing: [],
      now: new Date("2026-12-01T00:00:00Z"),
    });
    expect(slots).toEqual([]);
  });

  it("marks slot unavailable when bay is full", () => {
    const slots = computeSlots({
      date: "2026-12-14", // Monday
      durationMin: 30,
      washBays: 1,
      openingHours,
      closedDays: ["sunday"],
      existing: [{ starts_at: "2026-12-14T07:00:00.000Z", ends_at: "2026-12-14T07:30:00.000Z" }], // 08:00+01
      now: new Date("2026-12-01T00:00:00Z"),
    });
    const first = slots[0];
    expect(first.available).toBe(false);
    expect(slots.some((s) => s.available)).toBe(true);
  });

  it("allows overlap up to bay count", () => {
    const slots = computeSlots({
      date: "2026-12-14",
      durationMin: 30,
      washBays: 2,
      openingHours,
      closedDays: ["sunday"],
      existing: [{ starts_at: "2026-12-14T07:00:00.000Z", ends_at: "2026-12-14T07:30:00.000Z" }],
      now: new Date("2026-12-01T00:00:00Z"),
    });
    expect(slots[0].available).toBe(true);
  });
});
