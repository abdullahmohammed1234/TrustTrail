import { expect, test } from "@playwright/test";

/**
 * P21: exercise a safer path through each Student Safety Simulator scenario.
 * Asserts feedback appears before summary, and answers are not revealed before choice.
 */

const scenarios: {
  id: string;
  title: RegExp;
  firstChoice: RegExp;
  secondChoice: RegExp;
}[] = [
  {
    id: "sim-scholarship-fee",
    title: /fake scholarship processing fee/i,
    firstChoice: /independently verify the scholarship through official school channels/i,
    secondChoice: /ignore the email and report it through campus it or aid guidance/i,
  },
  {
    id: "sim-internship-pay",
    title: /suspicious internship upfront payment/i,
    firstChoice: /pause and verify the employer through official channels/i,
    secondChoice: /block the sender and keep a note for campus reporting guidance/i,
  },
  {
    id: "sim-account-suspend",
    title: /fake university account suspension/i,
    firstChoice: /ignore the sms and open your portal from a saved official bookmark/i,
    secondChoice: /treat the sms as suspicious and follow campus reporting guidance/i,
  },
  {
    id: "sim-marketplace",
    title: /marketplace off-platform payment/i,
    firstChoice: /require the official marketplace checkout only/i,
    secondChoice: /hold the line: checkout only, or no sale/i,
  },
  {
    id: "sim-student-org",
    title: /student organization event registration fraud/i,
    firstChoice: /message a known officer or check the official org portal\/channel/i,
    secondChoice: /thank them, don.?t pay, and help share a brief warning in the real channel/i,
  },
];

test.describe("P21 simulator journeys", () => {
  for (const s of scenarios) {
    test(`safer path: ${s.id}`, async ({ page }) => {
      await page.goto(`/academy/simulator/${s.id}`);
      await expect(page.getByRole("heading", { name: s.title })).toBeVisible();

      // Choices visible; feedback not yet.
      await expect(page.getByRole("button", { name: s.firstChoice })).toBeVisible();
      await expect(page.getByText(/recommended protective action/i)).toHaveCount(0);

      await page.getByRole("button", { name: s.firstChoice }).click();
      await expect(page.getByText(/feedback/i).first()).toBeVisible();
      await expect(page.getByText(/recommended protective action/i)).toBeVisible();
      await expect(page.getByText(/potential consequences/i)).toBeVisible();

      await page.getByRole("button", { name: /continue to next decision/i }).click();
      await page.getByRole("button", { name: s.secondChoice }).click();
      await expect(page.getByText(/feedback/i).first()).toBeVisible();
      // Terminal feedback must appear before summary.
      await expect(page.getByRole("heading", { name: /scenario complete/i })).toHaveCount(0);
      await page.getByRole("button", { name: /see scenario summary/i }).click();
      await expect(page.getByRole("heading", { name: /scenario complete/i })).toBeVisible();
      await expect(page.getByRole("button", { name: /retry this scenario/i })).toBeVisible();
    });
  }

  test("API failure on optional live investigate is honest", async ({ page }) => {
    await page.route("**/api/investigate", async (route) => {
      await route.abort("failed");
    });
    await page.goto("/academy/simulator/sim-scholarship-fee");
    await page
      .getByRole("button", {
        name: /independently verify the scholarship through official school channels/i,
      })
      .click();
    await page.getByRole("button", { name: /continue to next decision/i }).click();
    await page
      .getByRole("button", {
        name: /ignore the email and report it through campus it or aid guidance/i,
      })
      .click();
    await page.getByRole("button", { name: /see scenario summary/i }).click();
    await page.getByRole("button", { name: /investigate this message with trusttrail/i }).click();
    await expect(page.getByRole("alert")).toBeVisible({ timeout: 15_000 });
  });
});
