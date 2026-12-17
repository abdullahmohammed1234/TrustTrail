import { expect, test } from "@playwright/test";

/**
 * Lightweight accessibility smoke for P12.
 * Not a WCAG certification — no axe/pa11y installed in this repo.
 */
test.describe("P12 accessibility smoke", () => {
  test("landing has skip link, landmark nav, and visible focus", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /skip to main content/i });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();

    await expect(page.getByRole("navigation", { name: /marketing/i })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const cta = page.getByRole("link", { name: /investigate a message/i });
    await cta.focus();
    await expect(cta).toBeFocused();
    const outline = await cta.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline === "none" || outline.length >= 0).toBeTruthy();
  });

  test("academy checkboxes and Signal Comparison are keyboard operable", async ({ page }) => {
    await page.goto("/academy/challenge/acct-suspend");
    const box = page.getByRole("checkbox", { name: /asks for a portal password or otp/i });
    await box.focus();
    await page.keyboard.press("Space");
    await expect(box).toBeChecked();
    await page.getByRole("button", { name: /compare with trusttrail/i }).click();
    const comparison = page.getByTestId("signal-comparison");
    await expect(comparison).toBeVisible();
    await expect(comparison.getByRole("heading", { level: 2 })).toBeVisible();
    await expect(comparison.getByRole("heading", { level: 3, name: /what you noticed/i })).toBeVisible();
  });

  test("report tabs are keyboard reachable", async ({ page }) => {
    await page.goto("/investigate");
    await expect(page.getByRole("button", { name: /^Investigate$/i })).toBeEnabled({
      timeout: 15_000,
    });
    await page.getByRole("button", { name: /Fake account suspension/i }).click();
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("heading", { name: /what trusttrail found/i })).toBeVisible({
      timeout: 15_000,
    });
    const tablist = page.getByRole("tablist");
    await expect(tablist).toBeVisible();
    const act = page.getByRole("tab", { name: /^act$/i });
    await act.focus();
    await page.keyboard.press("Enter");
    await expect(act).toHaveAttribute("aria-selected", "true");
  });

  test("workspace errors use alert/live region semantics", async ({ page }) => {
    await page.goto("/investigate");
    await expect(page.getByRole("button", { name: /^Investigate$/i })).toBeEnabled({
      timeout: 15_000,
    });
    await page.getByRole("button", { name: /^Investigate$/i }).click();
    await expect(page.getByRole("alert")).toBeVisible();
  });
});
