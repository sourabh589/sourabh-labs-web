import { test, expect } from "@playwright/test";

test("home page renders Sourabh Labs branding and apps link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Sourabh Labs")).toBeVisible();
  await page.getByRole("link", { name: /View Apps/i }).click();
  await expect(page).toHaveURL(/\/apps/);
});

test("admin route redirects unauthenticated visitor to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});
