// Prints where a page's first load spends its time, from one Lighthouse run.
// Usage: bun scripts/load.ts [url]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Item = Record<string, any>;
type Audits = Record<
  string,
  { numericValue?: number; details?: { items?: Item[] } }
>;

const url = process.argv[2] ?? "https://learn.rising.sh/";
const dir = mkdtempSync(join(tmpdir(), "load-"));
const out = join(dir, "lh.json");
const run = spawnSync(
  "./node_modules/.bin/lighthouse",
  [
    url,
    "--only-categories=performance",
    "--preset=desktop",
    "--chrome-flags=--headless=new --no-sandbox",
    "--quiet",
    "--output=json",
    `--output-path=${out}`,
  ],
  { stdio: "inherit" },
);
if (run.status !== 0) process.exit(run.status ?? 1);

const report = JSON.parse(readFileSync(out, "utf8"));
rmSync(dir, { recursive: true });
const audits: Audits = report.audits;
const items = (id: string): Item[] => audits[id]?.details?.items ?? [];
const ms = (value: number | undefined) =>
  value === undefined ? "-" : `${Math.round(value)} ms`;
const row = (name: string, value: string) =>
  console.log(`  ${name.padEnd(34)}${value}`);

console.log(`\n${url}  (lab run: simulated desktop, one sample)\n`);
console.log("Milestones");
for (const [name, id] of [
  ["server response", "server-response-time"],
  ["first contentful paint", "first-contentful-paint"],
  ["largest contentful paint", "largest-contentful-paint"],
  ["interactive", "interactive"],
  ["total blocking time", "total-blocking-time"],
] as const)
  row(name, ms(audits[id]?.numericValue));

console.log("\nLargest contentful paint, by phase");
const phases = items("lcp-breakdown-insight")[0]?.items ?? [];
for (const phase of phases) row(phase.label, ms(phase.duration));

console.log("\nMain thread, by process");
for (const group of items("mainthread-work-breakdown"))
  row(group.groupLabel, ms(group.duration));

console.log("\nScripts, by time (total / scripting)");
for (const script of items("bootup-time").slice(0, 6))
  row(
    String(script.url).replace(/^https?:\/\/[^/]+/, ""),
    `${ms(script.total)} / ${ms(script.scripting)}`,
  );

const requests = items("network-requests");
const bytes = requests.reduce((sum, item) => sum + (item.transferSize ?? 0), 0);
console.log(
  `\nNetwork: ${requests.length} requests, ${Math.round(bytes / 1024)} KB transferred`,
);
const blocking = items("render-blocking-insight");
console.log(`Render-blocking requests: ${blocking.length}`);
for (const item of blocking)
  console.log(`  ${String(item.url).replace(/^https?:\/\/[^/]+/, "")}`);
