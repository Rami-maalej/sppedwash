import { describe, expect, it, beforeEach } from "vitest";
import { rateLimit, resetRateLimitForTests } from "@/lib/auth/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => resetRateLimitForTests());

  it("allows up to limit then blocks", () => {
    const key = "k";
    expect(rateLimit(key, 2, 1000).ok).toBe(true);
    expect(rateLimit(key, 2, 1000).ok).toBe(true);
    const third = rateLimit(key, 2, 1000);
    expect(third.ok).toBe(false);
    expect(third.remaining).toBe(0);
  });
});
