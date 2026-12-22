import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { Syllabus } from "@learn/course/syllabus";
import { Ledger } from "./ledger";
import { plan } from "./plan";
import { Verifier, type Check, type Shard } from "./verify";

const BINARY = resolve(import.meta.dir, "../../cli/dist/rising");

function cache(): string {
  return process.env.XDG_CACHE_HOME || join(homedir(), ".cache");
}

function describe(check: Check): string {
  const mark = check.good ? "ok  " : "BAD ";
  const time = `${check.seconds.toFixed(1)}s`.padStart(6);
  const head = `${check.course}/${check.subject}`.padEnd(44);
  const detail = check.good ? check.detail.split("\n")[0] : check.detail;
  return `${mark} ${time} ${head} ${check.label.padEnd(20)} ${detail}`;
}

function shardOf(text: string): Shard {
  const [index, count] = text.split("/").map(Number);
  if (
    !Number.isInteger(index) ||
    !Number.isInteger(count) ||
    index! < 1 ||
    index! > count!
  ) {
    throw new Error(`--shard takes I/N with 1 <= I <= N, not ${text}`);
  }
  return { index: index! - 1, count: count! };
}

function onMacos(folder: string): boolean {
  return new Syllabus(folder).manifest.verify?.macos === true;
}

async function main(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      all: { type: "boolean", default: false },
      plan: { type: "boolean", default: false },
      ledger: { type: "string", default: join(cache(), "rising", "verified") },
      shard: { type: "string", default: "1/1" },
      rising: { type: "string", default: BINARY },
      macos: { type: "boolean", default: false },
    },
  });
  const folders = values.macos ? positionals.filter(onMacos) : positionals;
  if (folders.length === 0) throw new Error("no course to verify");
  const verifier = new Verifier(
    resolve(values.rising),
    new Ledger(resolve(values.ledger)),
  );
  try {
    if (values.plan) {
      const pending = [];
      for (const folder of folders)
        pending.push(await verifier.pending(folder));
      console.log(JSON.stringify(plan(pending)));
      return 0;
    }
    const options = { again: values.all, shard: shardOf(values.shard) };
    let bad = 0;
    for (const folder of folders) {
      const { checks, unchanged } = await verifier.verify(folder, options);
      for (const check of checks) {
        if (!check.good) bad++;
        console.log(describe(check));
      }
      if (unchanged > 0) {
        console.log(
          `${basename(resolve(folder))}: ${unchanged} exercises and lessons passed before with the same inputs`,
        );
      }
    }
    if (bad) console.log(`${bad} BAD`);
    return bad ? 1 : 0;
  } finally {
    verifier.close();
  }
}

process.exit(await main(process.argv.slice(2)));
