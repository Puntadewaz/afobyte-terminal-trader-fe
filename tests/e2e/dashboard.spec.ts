import { expect, test } from "@playwright/test";

test("dashboard renders key cards", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page.getByText("Portfolio Value")).toBeVisible();
  await expect(page.getByText("Net This Month")).toBeVisible();
  await expect(page.getByText("Recent Alerts")).toBeVisible();
});
