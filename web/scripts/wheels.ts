// Publishes wheels as a static package index (PEP 503), so a learner installs with
//
//   uv tool install --python 3.15 --index https://learn.rising.sh/simple/ "rising[web]"
//
//   bun scripts/wheels.ts WHEELS OUT
//
// WHEELS holds the built wheels. OUT gets one folder per project, its wheels and an index.html
// that links them with their sha256. uv asks this index first and stops at the first index that
// has a project, so a PyPI project of the same name never replaces ours. Every other dependency
// gets a 404 here and comes from PyPI.

import { createHash } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const [wheels, out] = process.argv.slice(2);
if (!wheels || !out) {
  console.error("usage: bun scripts/wheels.ts WHEELS OUT");
  process.exit(2);
}

const byProject = new Map<string, string[]>();
for (const file of readdirSync(wheels).filter((name) =>
  name.endsWith(".whl"),
)) {
  const project = normalize(file.split("-")[0] ?? file);
  byProject.set(project, [...(byProject.get(project) ?? []), file]);
}
if (byProject.size === 0) {
  console.error(`wheels: no wheel in ${wheels}`);
  process.exit(1);
}

for (const [project, files] of byProject) {
  const folder = join(out, project);
  mkdirSync(folder, { recursive: true });
  const links = files.map((file) => {
    copyFileSync(join(wheels, file), join(folder, file));
    const sha = createHash("sha256")
      .update(readFileSync(join(wheels, file)))
      .digest("hex");
    return `<a href="${file}#sha256=${sha}">${file}</a><br>`;
  });
  writeFileSync(join(folder, "index.html"), page(project, links));
}
const projects = [...byProject.keys()].map(
  (name) => `<a href="${name}/">${name}</a><br>`,
);
writeFileSync(join(out, "index.html"), page("rising", projects));
console.log(`wheels: ${[...byProject.keys()].join(", ")} in ${out}`);

/** The project name as PEP 503 writes it in a URL. */
function normalize(name: string): string {
  return name.toLowerCase().replaceAll(/[-_.]+/g, "-");
}

function page(title: string, links: string[]): string {
  return `<!doctype html>\n<html><head><title>${title}</title></head><body>\n${links.join("\n")}\n</body></html>\n`;
}
