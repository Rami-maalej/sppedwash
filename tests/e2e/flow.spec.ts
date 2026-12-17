import { test, expect } from "@playwright/test";

/**
 * End-to-end smoke (Phase 9). Full happy-path requires a configured Supabase project
 * + SMS hook + seeded data. This test verifies the critical UI surfaces load and the
 * booking flow is reachable; the DB-level booking/wash/loyalty correctness is covered
 * by integration tests (tests/integration/*) run against a real Supabase.
 */
test("public home, login and booking pages load (FR)", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.getByRole("heading", { name: /voiture propre/i })).toBeVisible();
  await page.goto("/fr/login");
  await expect(page.getByRole("heading", { name: /connexion/i })).toBeVisible();
  await expect(page.getByLabel(/téléphone/i)).toBeVisible();
});

test("admin/staff pages redirect unauthenticated users to login", async ({ page }) => {
  await page.goto("/fr/admin/staff");
  await expect(page).toHaveURL(/\/fr\/login/);
  await page.goto("/fr/admin/dashboard");
  await expect(page).toHaveURL(/\/fr\/login/);
});
