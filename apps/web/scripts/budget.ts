// Fails when a built client asset outgrows its budget, so a heavy dependency or font shows up in review.
// Limits are gzip bytes for scripts and styles, raw bytes for fonts (woff2 is already compressed).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ASSETS = fileURLToPath(
  new URL(
    "../.cloudflare/output/v1/workers/default/assets/assets",
    import.meta.url,
  ),
);

const KB = 1024;
const budgets: { name: string; match: RegExp; limit: number; gzip: boolean }[] =
  [
    {
      name: "editor (lazy)",
      match: /^editor-.*\.js$/,
      limit: 200 * KB,
      gzip: true,
    },
    {
      name: "shared runtime (account)",
      match: /^account-.*\.js$/,
      limit: 60 * KB,
      gzip: true,
    },
    { name: "any other script", match: /\.js$/, limit: 40 * KB, gzip: true },
    { name: "any style", match: /\.css$/, limit: 15 * KB, gzip: true },
    {
      name: "math font",
      match: /^stix-.*\.woff2$/,
      limit: 200 * KB,
      gzip: false,
    },
    { name: "any other font", match: /\.woff2$/, limit: 60 * KB, gzip: false },
  ];

function size(path: string, gzip: boolean): number {
  const bytes = readFileSync(path);
  return gzip ? gzipSync(bytes).length : bytes.length;
}

const failures: string[] = [];
for (const file of readdirSync(ASSETS)) {
  const path = join(ASSETS, file);
  if (!statSync(path).isFile()) continue;
  const budget = budgets.find((b) => b.match.test(file));
  if (!budget) continue;
  const bytes = size(path, budget.gzip);
  if (bytes > budget.limit)
    failures.push(
      `${file}: ${(bytes / KB).toFixed(1)} KB over ${budget.name} budget ${budget.limit / KB} KB`,
    );
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("every asset is within its budget");
