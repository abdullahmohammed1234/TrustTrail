import { chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../submission-assets");
const base = "http://127.0.0.1:5173";

async function shot(page, name, opts = {}) {
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, fullPage: opts.fullPage ?? false });
  console.log("wrote", file);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(base + "/");
await page.waitForSelector("h1");
await shot(page, "01-landing.png");

await page.goto(base + "/investigate");
await page.getByText(/online/i).first().waitFor({ timeout: 15_000 });
await shot(page, "02-investigate-workspace.png");

await page.getByRole("button", { name: /Fake account suspension/i }).click();
await page.getByRole("button", { name: /^Investigate$/i }).click();
await page.getByRole("heading", { name: /results overview/i }).waitFor({ timeout: 15_000 });
await shot(page, "03-report-overview.png");

await page.getByRole("tab", { name: /Evidence/i }).click();
await page.getByText(/Evidence in context/i).waitFor();
await shot(page, "04-report-evidence.png");

await page.getByRole("tab", { name: /Learn/i }).click();
await page.getByRole("heading", { name: /techniques explained/i }).waitFor();
await shot(page, "05-report-learn.png");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/");
await page.waitForSelector("h1");
await shot(page, "06-mobile-landing.png");

await browser.close();
console.log("done");
