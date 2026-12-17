/**
 * Capture judge-facing screenshots into submission-assets/ from the live local app.
 * Requires Vite :5173 + Flask :5000 already running.
 */
import { chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../submission-assets");
const base = "http://127.0.0.1:5173";

async function settle(page) {
  await page.waitForTimeout(400);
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
await page.getByRole("button", { name: /^Investigate$/i }).waitFor({ state: "attached" });
await page.waitForTimeout(800);
await shot(page, "02-investigate-workspace.png");

await page.getByRole("button", { name: /Fake scholarship fee/i }).click();
await page.getByRole("button", { name: /^Investigate$/i }).click();
await page.getByRole("heading", { name: /what trusttrail found/i }).waitFor({ timeout: 15_000 });
await shot(page, "03-report-overview.png");

await page.getByRole("tab", { name: /evidence/i }).click();
await page.getByText(/all findings/i).waitFor();
await shot(page, "04-report-evidence.png");

await page.getByRole("tab", { name: /impact trail/i }).click();
await page.getByTestId("evidence-impact-trail").waitFor();
await shot(page, "05-report-impact-trail.png");

await page.getByRole("tab", { name: /^act$/i }).click();
await page.getByRole("heading", { name: /investigate → understand → act/i }).waitFor();
await shot(page, "06-report-action-center.png");

await page.getByRole("tab", { name: /transparency/i }).click();
await page.getByRole("heading", { name: /detection transparency center/i }).waitFor();
await shot(page, "07-report-transparency.png");

await page.goto(base + "/academy/challenge/scholarship-fee");
await page.getByRole("heading", { name: /fake scholarship processing fee/i }).waitFor();
await shot(page, "08-academy-challenge.png");

await page.getByRole("checkbox", { name: /gift cards/i }).check();
await page.getByRole("checkbox", { name: /guaranteed award/i }).check();
await page.getByRole("button", { name: /compare with trusttrail/i }).click();
const comparison = page.getByTestId("signal-comparison");
await comparison.waitFor();
await page.getByText(/heuristic score/i).waitFor({ timeout: 15_000 });
await comparison.scrollIntoViewIfNeeded();
await shot(page, "09-signal-comparison.png");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/");
await page.waitForSelector("h1");
await shot(page, "10-mobile-landing.png");

await browser.close();
console.log("done");
