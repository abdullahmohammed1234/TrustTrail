import { defineConfig, devices } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendPython = path.join(root, "backend", ".venv", "Scripts", "python.exe");
const reuse = !process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: `"${backendPython}" wsgi.py`,
      cwd: path.join(root, "backend"),
      url: "http://127.0.0.1:5000/api/health",
      reuseExistingServer: reuse,
      timeout: 120_000,
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 5173",
      cwd: path.join(root, "frontend"),
      url: "http://127.0.0.1:5173",
      reuseExistingServer: reuse,
      timeout: 120_000,
    },
  ],
});
