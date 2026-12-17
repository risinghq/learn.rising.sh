import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { forget, token } from "./auth";
import { names, type Course } from "./course";
import { dir } from "./dirs";
import { Fail } from "./fail";
import { notice } from "./notice";
import { call, json } from "./site";

type Entry = {
  exercise: string;
  revision: string;
  at: string;
  state: "local" | "synced" | "rejected";
};

function file(slug: string): string {
  return join(dir("state"), "progress", `${slug}.json`);
}

function read(slug: string): Entry[] {
  const path = file(slug);
  if (!existsSync(path)) return [];
  try {
    return JSON.parse(readFileSync(path, "utf8")) as Entry[];
  } catch {
    throw new Fail(
      `Your progress file ${path} is damaged. Delete it and run \`rising sync\` to restore what your account holds.`,
    );
  }
}

/**
 * Every change re-reads the file and writes it back in one synchronous step,
 * so a solve recorded while another command waits on the network survives.
 */
function update(slug: string, change: (entries: Entry[]) => void): void {
  const entries = read(slug);
  change(entries);
  const path = file(slug);
  mkdirSync(dirname(path), { recursive: true });
  const staging = `${path}.${process.pid}`;
  writeFileSync(staging, JSON.stringify(entries, null, 1) + "\n");
  renameSync(staging, path);
}

export function solved(course: Course): Set<string> {
  const known = new Set(names(course));
  return new Set(
    read(course.slug)
      .map((entry) => entry.exercise)
      .filter((name) => known.has(name)),
  );
}

export function solvedCount(slug: string): number {
  return new Set(read(slug).map((entry) => entry.exercise)).size;
}

export function nextUnsolved(course: Course): string | undefined {
  const done = solved(course);
  return names(course).find((name) => !done.has(name));
}

/** Returns false when the site refused the token. */
async function push(slug: string, bearer: string): Promise<boolean> {
  const states = new Map<string, Entry["state"]>();
  let alive = true;
  for (const entry of read(slug)) {
    if (entry.state !== "local" || !alive) continue;
    const body = JSON.stringify({
      course: slug,
      exercise: entry.exercise,
      revision: entry.revision,
    });
    let status: number;
    try {
      status = (
        await call("/api/v1/results", { method: "POST", body, token: bearer })
      ).status;
    } catch {
      break;
    }
    if (status === 401) alive = false;
    else if (status >= 200 && status < 300)
      states.set(entry.exercise, "synced");
    else if (status >= 400 && status < 500 && status !== 429)
      states.set(entry.exercise, "rejected");
  }
  update(slug, (entries) => {
    for (const entry of entries) {
      const state = states.get(entry.exercise);
      if (state !== undefined && entry.state === "local") entry.state = state;
    }
  });
  return alive;
}

function ended(): void {
  forget();
  notice(
    "Your session ended. Run `rising login` to keep saving your progress.",
  );
}

/** The solve also goes to the account when the learner is signed in. */
export async function record(course: Course, name: string): Promise<void> {
  let added = false;
  update(course.slug, (entries) => {
    if (entries.some((entry) => entry.exercise === name)) return;
    entries.push({
      exercise: name,
      revision: course.revision,
      at: new Date().toISOString(),
      state: "local",
    });
    added = true;
  });
  if (!added) return;
  const bearer = token();
  if (bearer !== undefined && !(await push(course.slug, bearer))) ended();
}

type Solve = { exercise: string; revision: string; solvedAt: string };

export async function sync(course: Course): Promise<void> {
  const bearer = token();
  if (bearer === undefined)
    throw new Fail("You are not signed in. Run `rising login` first.");
  if (!(await push(course.slug, bearer))) {
    ended();
    return;
  }
  const response = await call(
    `/api/v1/progress?course=${encodeURIComponent(course.slug)}`,
    {
      token: bearer,
    },
  );
  if (!response.ok) return;
  const account = json<Solve[]>(response);
  update(course.slug, (entries) => {
    for (const solve of account) {
      const here = entries.find((entry) => entry.exercise === solve.exercise);
      if (here) here.state = "synced";
      else {
        entries.push({
          exercise: solve.exercise,
          revision: solve.revision,
          at: solve.solvedAt,
          state: "synced",
        });
      }
    }
  });
  const noun = account.length === 1 ? "exercise" : "exercises";
  console.log(`${account.length} ${noun} of ${course.title} in your account.`);
}
