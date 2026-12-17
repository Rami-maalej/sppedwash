import { expect, test } from "@playwright/test";

test.describe("home page", () => {
  test("shows French content on a 375px screen", async ({ page }) => {
    await page.goto("/fr");

    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { name: "Une voiture propre, sans compromis." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Réserver" }).first()).toBeVisible();
    await expect(page.getByText("Services et tarifs")).toBeVisible();
    await expect(page.getByText("30 TND").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Ouvrir dans Google Maps" })).toBeVisible();
  });

  test("shows Arabic content with RTL on a 375px screen", async ({ page }) => {
    await page.goto("/ar");

    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "سيارة نظيفة، بلا تنازلات." })).toBeVisible();
    await expect(page.getByRole("link", { name: "احجز الآن" }).first()).toBeVisible();
    await expect(page.getByText("الخدمات والأسعار")).toBeVisible();
    await expect(page.getByRole("link", { name: "افتح في خرائط Google" })).toBeVisible();
  });
});
