import { describe, expect, it } from "vitest";

/**
 * Pure model of the loyalty rule used by complete_wash SQL:
 * - counter tracks paid washes in current cycle (0..5)
 * - after 5 paid washes, the 6th is free, counter resets to 0, cycle restarts
 * - a free wash does not count
 * - idempotency: same key records once
 */
function applyWashes(keys: string[]) {
  let counter = 0;
  const seen = new Set<string>();
  const results: { key: string; isFree: boolean; counterAfter: number; skipped: boolean }[] = [];
  for (const key of keys) {
    if (seen.has(key)) {
      results.push({ key, isFree: false, counterAfter: counter, skipped: true });
      continue;
    }
    seen.add(key);
    const isFree = counter >= 5;
    counter = isFree ? 0 : counter + 1;
    results.push({ key, isFree, counterAfter: counter, skipped: false });
  }
  return { counter, results };
}

describe("loyalty rule (model)", () => {
  it("washes 1-5 paid, 6th free, 7th paid (cycle restarts)", () => {
    const r = applyWashes(["1","2","3","4","5","6","7"]);
    expect(r.results.map((x) => x.isFree)).toEqual([false,false,false,false,false,true,false]);
    expect(r.results.map((x) => x.counterAfter)).toEqual([1,2,3,4,5,0,1]);
    expect(r.counter).toBe(1);
  });

  it("double tap records once", () => {
    const r = applyWashes(["a","a","b"]);
    expect(r.results[0].skipped).toBe(false);
    expect(r.results[1].skipped).toBe(true);
    expect(r.counter).toBe(2);
  });

  it("void effect: removing a paid wash decrements count (modelled by rebuild)", () => {
    // simulate: two paid washes recorded, then first voided => rebuild from remaining
    const recorded = [
      { key: "w1", isFree: false, voided: true },
      { key: "w2", isFree: false, voided: false },
    ];
    const active = recorded.filter((w) => !w.voided).map((w) => w.key);
    const r = applyWashes(active);
    expect(r.counter).toBe(1);
  });
});
