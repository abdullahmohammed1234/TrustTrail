import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WIDTHS = [1440, 1024, 768, 390] as const;
const ROUTES = [
  "/",
  "/product",
  "/how-it-works",
  "/privacy",
  "/investigate",
  "/academy",
] as const;

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../docs/p12-screenshots",
);

async function assertNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    return {
      clientWidth: doc.clientWidth,
      scrollWidth: Math.max(doc.scrollWidth, body?.scrollWidth ?? 0),
    };
  });
  expect(
    metrics.scrollWidth,
    `horizontal overflow: scrollWidth ${metrics.scrollWidth} > clientWidth ${metrics.clientWidth}`,
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function shot(page: Page, name: string) {
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({
    path: path.join(shotDir, `${name}.png`),
    fullPage: false,
  });
}

test.describe("P12 responsive visual audit", () => {
  for (const width of WIDTHS) {
    test.describe(`${width}px`, () => {
      test.use({ viewport: { width, height: width <= 390 ? 844 : 900 } });

      for (const route of ROUTES) {
        test(`route ${route}`, async ({ page }) => {
          await page.goto(route);
          await expect(page.locator("body")).toBeVisible();
          await assertNoHorizontalOverflow(page);
          const slug = route === "/" ? "home" : route.replace(/\//g, "").replace(/-/g, "");
          await shot(page, `${width}-${slug}`);
        });
      }

      test("investigate report Act + Transparency", async ({ page }) => {
        await page.goto("/investigate");
        await expect(page.getByRole("button", { name: /^Investigate$/i })).toBeEnabled({
          timeout: 15_000,
        });
        await page.getByRole("button", { name: /Fake account suspension/i }).click();
        await page.getByRole("button", { name: /^Investigate$/i }).click();
        await expect(page.getByRole("heading", { name: /what trusttrail found/i })).toBeVisible({
          timeout: 15_000,
        });
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-report-overview`);

        await page.getByRole("button", { name: /open full impact trail/i }).click();
        await expect(page.getByTestId("evidence-impact-trail")).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-report-impact`);

        await page.getByRole("tab", { name: /^act$/i }).click();
        await expect(
          page.getByRole("heading", { name: /investigate → understand → act/i }),
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-report-act`);

        await page.getByRole("tab", { name: /transparency/i }).click();
        await expect(
          page.getByRole("heading", { name: /detection transparency center/i }),
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-report-transparency`);
      });

      test("academy challenge + Signal Comparison", async ({ page }) => {
        await page.goto("/academy/challenge/acct-suspend");
        await expect(
          page.getByRole("heading", { name: /fake university account suspension/i }),
        ).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-academy-challenge`);

        await page
          .getByRole("checkbox", { name: /asks for a portal password or otp/i })
          .check();
        await page.getByRole("button", { name: /compare with trusttrail/i }).click();
        await expect(page.getByTestId("signal-comparison")).toBeVisible();
        await expect(page.getByText(/heuristic score/i)).toBeVisible({ timeout: 15_000 });
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-signal-comparison`);
      });

      test("academy safety resources + mobile menu", async ({ page }) => {
        await page.goto("/academy");
        const topic = page.getByText(/^university account impersonation$/i);
        await topic.click();
        await expect(page.getByText(/before you respond/i).first()).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await shot(page, `${width}-academy-safety`);

        // Tailwind `md` is 768px — desktop marketing nav is visible at 768+, Menu below.
        if (width < 768) {
          const menu = page.getByRole("button", { name: /^menu$/i });
          await expect(menu).toBeVisible();
          await menu.click();
          await expect(page.getByRole("navigation", { name: /mobile/i })).toBeVisible();
          await assertNoHorizontalOverflow(page);
          await shot(page, `${width}-mobile-nav`);
        }
      });
    });
  }
});
