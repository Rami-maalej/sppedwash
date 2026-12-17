import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";

describe("siteConfig", () => {
  it("uses Tunisia timezone and supported locales", () => {
    expect(siteConfig.timezone).toBe("Africa/Tunis");
    expect(siteConfig.defaultLocale).toBe("fr");
    expect(siteConfig.locales).toEqual(["fr", "ar"]);
  });

  it("stores phone in international format", () => {
    expect(siteConfig.phone).toMatch(/^\+216\d{8}$/);
  });

  it("defines services with TND prices", () => {
    expect(siteConfig.currency).toBe("TND");
    expect(siteConfig.services.length).toBeGreaterThan(0);
    for (const service of siteConfig.services) {
      expect(service.priceTnd).toBeGreaterThan(0);
      expect(service.id).toBeTruthy();
    }
  });
});
