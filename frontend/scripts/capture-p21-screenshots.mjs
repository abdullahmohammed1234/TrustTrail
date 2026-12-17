/**
 * P21 judge-facing screenshots → submission-assets/
 * Requires Vite :5173 + Flask :5000 already running.
 */
import { chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../submission-assets");
const base = "http://127.0.0.1:5173";

async function settle(page) {
  await page.waitForTimeout(500);
}

async function shot(page, name) {
  const file = path.join(outDir, name);
  await settle(page);
  await page.screenshot({ path: file, fullPage: false });
  console.log("wrote", file);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(base + "/");
await page.waitForSelector("h1");
await shot(page, "01-landing.png");

await page.goto(base + "/investigate");
await page.getByRole("button", { name: /^Investigate$/i }).waitFor({ state: "visible", timeout: 15_000 });
await page.waitForTimeout(800);
await shot(page, "02-investigation.png");

await page.getByRole("button", { name: /Fake scholarship fee/i }).click();
await page.getByRole("button", { name: /^Investigate$/i }).click();
await page.getByRole("heading", { name: /what trusttrail found/i }).waitFor({ timeout: 15_000 });

await page.getByRole("tab", { name: /evidence/i }).click();
await page.getByText(/all findings/i).waitFor();
await shot(page, "03-report-evidence.png");

await page.getByRole("tab", { name: /impact trail/i }).click();
await page.getByTestId("manipulation-map").waitFor();
await page.getByTestId("manipulation-map").scrollIntoViewIfNeeded();
await shot(page, "05-manipulation-map.png");

await page.getByTestId("evidence-impact-trail").scrollIntoViewIfNeeded();
await shot(page, "04-evidence-to-impact.png");

await page.getByRole("tab", { name: /^act$/i }).click();
await page.getByRole("heading", { name: /investigate → understand → act/i }).waitFor();
await shot(page, "06-action-center.png");

await page.goto(base + "/academy/challenge/scholarship-fee");
await page.getByRole("heading", { name: /fake scholarship processing fee/i }).waitFor();
await page.getByRole("checkbox", { name: /gift cards/i }).check();
await page.getByRole("checkbox", { name: /guaranteed award/i }).check();
await page.getByRole("button", { name: /compare with trusttrail/i }).click();
const comparison = page.getByTestId("signal-comparison");
await comparison.waitFor();
await page.getByText(/heuristic score/i).waitFor({ timeout: 15_000 });
await comparison.scrollIntoViewIfNeeded();
await shot(page, "07-signal-comparison.png");

await page.goto(base + "/academy");
await page.getByRole("heading", { name: /learn to recognize the threat before it happens/i }).waitFor();
await shot(page, "08-academy.png");

await page.goto(base + "/academy/simulator");
await page.getByRole("heading", { name: /practice the decision before the damage/i }).waitFor();
await shot(page, "09-simulator-start.png");

await page.goto(base + "/academy/simulator/sim-scholarship-fee");
await page.getByRole("heading", { name: /fake scholarship processing fee/i }).waitFor();
await page
  .getByRole("button", {
    name: /independently verify the scholarship through official school channels/i,
  })
  .click();
await page.getByText(/feedback/i).first().waitFor();
const feedback = page.getByText(/recommended protective action/i);
await feedback.waitFor();
await feedback.scrollIntoViewIfNeeded();
await page.evaluate(() => window.scrollBy(0, -120));
await shot(page, "10-simulator-decision-feedback.png");

await page.getByRole("button", { name: /continue to next decision/i }).click();
await page
  .getByRole("button", {
    name: /ignore the email and report it through campus it or aid guidance/i,
  })
  .click();
await page.getByRole("button", { name: /see scenario summary/i }).click();
await page.getByRole("heading", { name: /scenario complete/i }).waitFor();
await shot(page, "11-simulator-completion.png");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/academy/simulator");
await page.waitForSelector("h1");
await shot(page, "12-mobile-experience.png");

await browser.close();
console.log("done");
