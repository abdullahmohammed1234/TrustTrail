import { expect, test } from "@playwright/test";

test.describe("TrustTrail smoke", () => {
  test("application loads and reports API online", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "TrustTrail", level: 1 })).toBeVisible();
    await expect(page.getByText(/API online/i)).toBeVisible({ timeout: 15_000 });
  });

  test("benign message investigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/API online/i)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Campus newsletter/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByText(/Heuristic risk score/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/Informational|Low/i).first()).toBeVisible();
  });

  test("suspicious message investigation shows findings", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/API online/i)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Fake financial-aid SMS/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByText(/Heuristic risk score/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/Findings \(/i)).toBeVisible();
    await expect(page.getByText(/Recommended actions/i)).toBeVisible();
  });

  test("URL investigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/API online/i)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /IP-literal URL/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByText(/URL structural analysis/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/ip_host|IP/i).first()).toBeVisible();
  });

  test("API unavailable state", async ({ page }) => {
    await page.route("**/api/health", async (route) => {
      await route.abort("failed");
    });
    await page.route("**/api/investigate", async (route) => {
      await route.abort("failed");
    });

    await page.goto("/");
    await expect(page.getByText(/API unreachable/i)).toBeVisible({ timeout: 15_000 });
  });
});
