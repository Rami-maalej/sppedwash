import { describe, expect, it } from "vitest";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";

describe("i18n", () => {
  it("recognizes supported locales", () => {
    expect(hasLocale("fr")).toBe(true);
    expect(hasLocale("ar")).toBe(true);
    expect(hasLocale("en")).toBe(false);
  });

  it("loads the French dictionary", async () => {
    const dict = await getDictionary("fr");
    expect(dict.nav.book).toBe("Réserver");
    expect(dict.services.currency).toBe("TND");
    expect(dict.services.items.exterior.name).toBeTruthy();
  });

  it("loads the Arabic dictionary", async () => {
    const dict = await getDictionary("ar");
    expect(dict.nav.book).toBe("احجز الآن");
    expect(dict.services.currency).toBe("د.ت");
    expect(dict.services.items.exterior.name).toBeTruthy();
  });
});
