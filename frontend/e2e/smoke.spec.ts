import { expect, test } from "@playwright/test";

test.describe("TrustTrail smoke", () => {
  test("application loads workspace and reports API online", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /check a message or url/i })).toBeVisible();
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test("benign message investigation opens report", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Campus newsletter/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /results overview/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("tablist")).toBeVisible();
  });

  test("suspicious message investigation shows overview findings", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Fake financial-aid SMS/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /results overview/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/key findings/i)).toBeVisible();
    await page.getByRole("tab", { name: /recommendations/i }).click();
    await expect(page.getByText(/recommended actions/i)).toBeVisible();
  });

  test("URL investigation and back navigation preserve report", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /IP-literal URL/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /results overview/i })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole("tab", { name: /technical/i }).click();
    await expect(page.getByText(/URL structural analysis/i)).toBeVisible();

    await page.getByRole("link", { name: /back to investigate/i }).click();
    await expect(page.getByRole("heading", { name: /check a message or url/i })).toBeVisible();
    await expect(page.getByText(/previous report available/i)).toBeVisible();
    await page.getByRole("button", { name: /open report/i }).click();
    await expect(page.getByRole("heading", { name: /results overview/i })).toBeVisible();
  });

  test("API unavailable state", async ({ page }) => {
    await page.route("**/api/health", async (route) => {
      await route.abort("failed");
    });
    await page.route("**/api/investigate", async (route) => {
      await route.abort("failed");
    });

    await page.goto("/");
    await expect(page.getByText(/unreachable|offline/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
