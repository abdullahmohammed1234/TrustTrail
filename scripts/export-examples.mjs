/**
 * Print EXAMPLE_SCENARIOS as JSON for local verification scripts.
 * Does not contact the network. Never logs scenario message bodies to stderr.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "frontend/src/lib/examples.ts"), "utf8");

const blockMatch = source.match(
  /export const EXAMPLE_SCENARIOS: ExampleScenario\[\] = (\[[\s\S]*?\n\]);/,
);
if (!blockMatch) {
  console.error("Could not locate EXAMPLE_SCENARIOS array");
  process.exit(1);
}

const literal = blockMatch[1].replace(
  /\b(id|title|description|mode|channel|message|url):/g,
  '"$1":',
);

let scenarios;
try {
  scenarios = Function(`"use strict"; return (${literal});`)();
} catch (err) {
  console.error("Failed to parse EXAMPLE_SCENARIOS:", err.message);
  process.exit(1);
}

process.stdout.write(JSON.stringify(scenarios));
