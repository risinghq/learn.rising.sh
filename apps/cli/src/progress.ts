// Which exercises the learner solved. The local file is the record: it works offline and without
// an account. When the learner is signed in, each solve also goes to the account, and `rising
// sync` sends what could not go and brings back what was solved elsewhere.
//
// An entry is "local" until the site answers. A 2xx makes it "synced", a 4xx other than 401 and
// 429 makes it "rejected" (the site does not know that revision or exercise), and a network
// error, 429 or 5xx leaves it local for the next sync.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { forget, token } from "./auth";
import { names, type Course } from "./course";
import { dir } from "./dirs";
import { Fail } from "./fail";
import { notice } from "./notice";
import { call, json } from "./site";

type Entry = { exercise: string; revision: string; at: string; state: string };

function file(slug: string): string {
  return join(dir("state"), "progress", `${slug}.json`);
}

function read(slug: string): Entry[] {
  if (!existsSync(file(slug))) return [];
  return JSON.parse(readFileSync(file(slug), "utf8")) as Entry[];
}

function write(slug: string, entries: Entry[]): void {
  mkdirSync(dirname(file(slug)), { recursive: true });
  writeFileSync(file(slug), JSON.stringify(entries, null, 1) + "\n");
}

export function solved(course: Course): Set<string> {
  const known = new Set(names(course));
  return new Set(
    read(course.slug)
      .map((entry) => entry.exercise)
      .filter((name) => known.has(name)),
  );
}

export function nextUnsolved(course: Course): string | undefined {
  const done = solved(course);
  return names(course).find((name) => !done.has(name));
}

/** Post the local entries; returns false when the token no longer works. */
async function push(slug: string, bearer: string): Promise<boolean> {
  const entries = read(slug);
  let alive = true;
  for (const entry of entries) {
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
    else if (status >= 200 && status < 300) entry.state = "synced";
    else if (status >= 400 && status < 500 && status !== 429)
      entry.state = "rejected";
  }
  write(slug, entries);
  return alive;
}

function ended(): void {
  forget();
  notice(
    "Your session ended. Run `rising login` to keep saving your progress.",
  );
}

/** Record a solve here, then in the account when the learner is signed in. */
export async function record(course: Course, name: string): Promise<void> {
  const entries = read(course.slug);
  if (entries.some((entry) => entry.exercise === name)) return;
  const at = new Date().toISOString();
  entries.push({
    exercise: name,
    revision: course.revision,
    at,
    state: "local",
  });
  write(course.slug, entries);
  const bearer = token();
  if (bearer !== undefined && !(await push(course.slug, bearer))) ended();
}

type Solve = { exercise: string; revision: string; solvedAt: string };

/** Send the local solves and take the account's; prints how many the account holds. */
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
  const entries = read(course.slug);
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
  write(course.slug, entries);
  console.log(
    `${account.length} exercises of ${course.title} in your account.`,
  );
}
