import { expect, test } from "@playwright/test";

test.describe("TrustTrail smoke", () => {
  test("landing page loads and CTA reaches workspace", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /don't just detect suspicious messages/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /investigate a message/i }).click();
    await expect(page.getByRole("heading", { name: /check a message or url/i })).toBeVisible();
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test("benign message investigation opens report", async ({ page }) => {
    await page.goto("/investigate");
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Campus newsletter/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /what trusttrail found/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("tablist")).toBeVisible();
  });

  test("suspicious message investigation shows overview findings", async ({ page }) => {
    await page.goto("/investigate");
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Fake account suspension/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /what trusttrail found/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/why it matters/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: /observed signal → safer response/i })).toBeVisible();
    await page.getByRole("button", { name: /open full impact trail/i }).click();
    await expect(page.getByTestId("evidence-impact-trail")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /from observed signal to safer response/i }),
    ).toBeVisible();
    await page.getByRole("tab", { name: /^act$/i }).click();
    await expect(page.getByRole("heading", { name: /investigate → understand → act/i })).toBeVisible();
    await page.getByRole("tab", { name: /transparency/i }).click();
    await expect(page.getByRole("heading", { name: /detection transparency center/i })).toBeVisible();
  });

  test("URL investigation and back navigation preserve report", async ({ page }) => {
    await page.goto("/investigate");
    await expect(page.getByText(/online/i).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /IP-literal URL/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /what trusttrail found/i })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByRole("tab", { name: /technical/i }).click();
    await expect(page.getByText(/URL structural analysis/i)).toBeVisible();

    await page.getByRole("link", { name: /back to investigate/i }).click();
    await expect(page.getByRole("heading", { name: /check a message or url/i })).toBeVisible();
    await expect(page.getByText(/previous report available/i)).toBeVisible();
    await page.getByRole("button", { name: /open report/i }).click();
    await expect(page.getByRole("heading", { name: /what trusttrail found/i })).toBeVisible();
  });

  test("marketing routes render", async ({ page }) => {
    await page.goto("/product");
    await expect(page.getByRole("heading", { name: /what trusttrail actually does/i })).toBeVisible();
    await page.goto("/how-it-works");
    await expect(page.getByRole("heading", { name: /how trusttrail investigates/i })).toBeVisible();
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: /what trusttrail processes/i })).toBeVisible();
    await page.goto("/about");
    await expect(
      page.getByRole("heading", { name: /built for student digital self-defense/i }),
    ).toBeVisible();
  });

  test("student safety simulator completes a decision stage", async ({ page }) => {
    await page.goto("/academy/simulator");
    await expect(
      page.getByRole("heading", { name: /practice the decision before the damage/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /start first scenario|continue simulator/i }).click();
    await expect(
      page.getByRole("heading", { name: /fake scholarship processing fee/i }),
    ).toBeVisible();
    await page
      .getByRole("button", {
        name: /independently verify the scholarship through official school channels/i,
      })
      .click();
    await expect(page.getByText(/feedback/i).first()).toBeVisible();
    await expect(page.getByText(/recommended protective action/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: /scenario complete/i })).toHaveCount(0);
    await page.getByRole("button", { name: /continue to next decision/i }).click();
    await expect(page.getByText(/situation/i).first()).toBeVisible();
  });

  test("academy challenge uses live API findings", async ({ page }) => {
    await page.goto("/academy");
    await expect(
      page.getByRole("heading", { name: /learn to recognize the threat before it happens/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /begin first challenge|continue learning/i }).click();
    await expect(
      page.getByRole("heading", { name: /fake university account suspension/i }),
    ).toBeVisible();
    await page
      .getByRole("checkbox", { name: /asks for a portal password or otp/i })
      .check();
    await page.getByRole("button", { name: /compare with trusttrail/i }).click();
    await expect(page.getByTestId("signal-comparison")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /see what you noticed\. understand what the evidence revealed/i,
      }),
    ).toBeVisible();
    await expect(page.getByText(/heuristic score/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("link", { name: /investigate a similar message/i })).toBeVisible();
  });

  test("API unavailable state", async ({ page }) => {
    await page.route("**/api/health", async (route) => {
      await route.abort("failed");
    });
    await page.route("**/api/investigate", async (route) => {
      await route.abort("failed");
    });

    await page.goto("/investigate");
    await expect(page.getByText(/unreachable|offline/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
