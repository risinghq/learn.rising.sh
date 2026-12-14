/** A commit graph that git commands rewrite, for the git playground. A commit is named
 * C0, C1 and so on; a copy made by rebase or cherry-pick adds a prime, so C3' is a copy
 * of C3. The state is immutable, so a list of states is the undo history. */

export type Commit = { id: string; parents: string[] };

export type Head = { branch: string } | { commit: string };

export type Repo = {
  /** In creation order. */
  commits: Commit[];
  branches: Record<string, string>;
  tags: Record<string, string>;
  head: Head;
};

export type Result =
  | { repo: Repo; message?: string }
  | { repo?: undefined; error: string };

export const INITIAL: Repo = {
  commits: [{ id: "C0", parents: [] }],
  branches: { main: "C0" },
  tags: {},
  head: { branch: "main" },
};

class GitError extends Error {}

const fail = (message: string): never => {
  throw new GitError(message);
};

const base = (id: string) => id.replace(/'+$/, "");

export function headCommit(repo: Repo): string {
  return "branch" in repo.head
    ? repo.branches[repo.head.branch]!
    : repo.head.commit;
}

function parentsOf(repo: Repo, id: string): string[] {
  return repo.commits.find((entry) => entry.id === id)?.parents ?? [];
}

/** Every commit reachable from `tips`, the tips included. */
export function reachable(repo: Repo, tips: string[]): Set<string> {
  const seen = new Set<string>();
  const stack = [...tips];
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...parentsOf(repo, id));
  }
  return seen;
}

/** The commits any branch, tag or HEAD can reach. */
export function referenced(repo: Repo): Set<string> {
  return reachable(repo, [
    ...Object.values(repo.branches),
    ...Object.values(repo.tags),
    headCommit(repo),
  ]);
}

const REF = /^([^~^]+)((?:[~^]\d*)*)$/;

/** Resolves a branch, tag, commit id or HEAD, with `~n`, `^` and `^n` suffixes. */
export function resolve(repo: Repo, ref: string): string {
  const match = REF.exec(ref) ?? fail(`not a valid revision: ${ref}`);
  const [, name, suffixes] = match;
  let id =
    name === "HEAD"
      ? headCommit(repo)
      : (repo.branches[name!] ??
        repo.tags[name!] ??
        repo.commits.find((entry) => entry.id === name)?.id ??
        fail(`not a valid revision: ${ref}`));
  for (const [, op, count] of suffixes!.matchAll(/([~^])(\d*)/g)) {
    const n = count === "" ? 1 : Number(count);
    if (op === "~") {
      for (let step = 0; step < n; step += 1)
        id =
          parentsOf(repo, id)[0] ?? fail(`${ref} goes past the first commit`);
    } else if (n > 0) {
      id = parentsOf(repo, id)[n - 1] ?? fail(`${ref} names no parent`);
    }
  }
  return id;
}

function nextId(repo: Repo): string {
  const numbers = repo.commits.map(({ id }) => Number(base(id).slice(1)));
  return `C${Math.max(...numbers) + 1}`;
}

function copyId(repo: Repo, of: string): string {
  const root = base(of);
  const primes = repo.commits
    .filter(({ id }) => base(id) === root)
    .map(({ id }) => id.length - root.length);
  return root + "'".repeat(Math.max(...primes) + 1);
}

/** Moves the checked-out branch, or a detached HEAD, to `id`. */
function moveHead(repo: Repo, id: string): Repo {
  return "branch" in repo.head
    ? { ...repo, branches: { ...repo.branches, [repo.head.branch]: id } }
    : { ...repo, head: { commit: id } };
}

function addCommit(repo: Repo, id: string, parents: string[]): Repo {
  return moveHead({ ...repo, commits: [...repo.commits, { id, parents }] }, id);
}

/** Flags in `known` that take no value, and the rest of the words in order. */
function split(
  args: string[],
  known: string[],
): { flags: Set<string>; rest: string[] } {
  const flags = new Set<string>();
  const rest: string[] = [];
  for (let at = 0; at < args.length; at += 1) {
    const arg = args[at]!;
    if (arg === "-m" || arg === "-am") {
      at += 1;
      continue;
    }
    if (arg.startsWith("-")) {
      if (!known.includes(arg)) fail(`unknown option ${arg}`);
      flags.add(arg);
    } else rest.push(arg);
  }
  return { flags, rest };
}

function newBranchName(repo: Repo, name: string | undefined): string {
  if (!name) fail("name the new branch");
  if (!/^[\w./-]+$/.test(name!) || name === "HEAD")
    fail(`${name} is not a valid branch name`);
  if (repo.branches[name!]) fail(`a branch named ${name} already exists`);
  return name!;
}

function commit(repo: Repo, args: string[]): Result {
  const { flags } = split(args, ["--amend", "--allow-empty", "-a"]);
  const head = headCommit(repo);
  if (flags.has("--amend"))
    return { repo: addCommit(repo, copyId(repo, head), parentsOf(repo, head)) };
  return { repo: addCommit(repo, nextId(repo), [head]) };
}

function branch(repo: Repo, args: string[]): Result {
  const { flags, rest } = split(args, ["-f", "-d", "-D"]);
  const [name, start] = rest;
  if (flags.has("-d") || flags.has("-D")) {
    if (!name || !repo.branches[name]) fail(`branch ${name ?? ""} not found`);
    if ("branch" in repo.head && repo.head.branch === name)
      fail(`cannot delete ${name}: HEAD is on it`);
    if (
      flags.has("-d") &&
      !reachable(repo, [headCommit(repo)]).has(repo.branches[name!]!)
    )
      fail(`${name} is not fully merged; git branch -D deletes it anyway`);
    const { [name!]: _gone, ...branches } = repo.branches;
    return { repo: { ...repo, branches } };
  }
  if (flags.has("-f")) {
    if (!name || !start) fail("usage: git branch -f NAME COMMIT");
    if ("branch" in repo.head && repo.head.branch === name)
      fail(`cannot force ${name}: HEAD is on it; use git reset`);
    return {
      repo: {
        ...repo,
        branches: { ...repo.branches, [name!]: resolve(repo, start!) },
      },
    };
  }
  const id = start ? resolve(repo, start) : headCommit(repo);
  return {
    repo: {
      ...repo,
      branches: { ...repo.branches, [newBranchName(repo, name)]: id },
    },
  };
}

function switchTo(repo: Repo, args: string[], checkout: boolean): Result {
  const create = checkout ? "-b" : "-c";
  const { flags, rest } = split(args, [create, "--detach"]);
  const [target, start] = rest;
  if (flags.has(create)) {
    const name = newBranchName(repo, target);
    const id = start ? resolve(repo, start) : headCommit(repo);
    return {
      repo: {
        ...repo,
        branches: { ...repo.branches, [name]: id },
        head: { branch: name },
      },
    };
  }
  if (!target) fail("name a branch to switch to");
  if (repo.branches[target!] && !flags.has("--detach"))
    return { repo: { ...repo, head: { branch: target! } } };
  const id = resolve(repo, target!);
  if (!checkout && !flags.has("--detach"))
    fail(
      `${target} is not a branch; git switch --detach ${target} looks at it`,
    );
  return {
    repo: { ...repo, head: { commit: id } },
    message: `HEAD is now detached at ${id}`,
  };
}

function merge(repo: Repo, args: string[]): Result {
  const { flags, rest } = split(args, ["--no-ff", "--ff-only"]);
  const [target] = rest;
  if (!target) fail("name what to merge");
  const head = headCommit(repo);
  const other = resolve(repo, target!);
  if (reachable(repo, [head]).has(other))
    return { repo, message: "Already up to date." };
  const fastForward = reachable(repo, [other]).has(head);
  if (fastForward && !flags.has("--no-ff"))
    return { repo: moveHead(repo, other), message: "Fast-forward" };
  if (flags.has("--ff-only")) fail("not possible to fast-forward, aborting");
  return { repo: addCommit(repo, nextId(repo), [head, other]) };
}

/** Copies `ids` in order onto HEAD, as rebase and cherry-pick do. */
function replay(repo: Repo, ids: string[]): Repo {
  return ids.reduce(
    (next, id) => addCommit(next, copyId(next, id), [headCommit(next)]),
    repo,
  );
}

/** The commits reachable from `tip` and not from `upstream`, oldest first, merges
 * dropped, and those whose copy `upstream` already holds skipped. */
function toReplay(repo: Repo, tip: string, upstream: string): string[] {
  const theirs = reachable(repo, [upstream]);
  const theirBases = new Set([...theirs].map(base));
  const mine = reachable(repo, [tip]);
  return repo.commits
    .filter(
      ({ id, parents }) =>
        mine.has(id) &&
        !theirs.has(id) &&
        parents.length === 1 &&
        !theirBases.has(base(id)),
    )
    .map(({ id }) => id);
}

function rebase(repo: Repo, args: string[]): Result {
  const { rest } = split(args, []);
  const [onto, branchName] = rest;
  if (!onto) fail("name the branch to rebase onto");
  let start = repo;
  if (branchName) {
    if (!repo.branches[branchName]) fail(`branch ${branchName} not found`);
    start = { ...repo, head: { branch: branchName } };
  }
  const upstream = resolve(start, onto!);
  const head = headCommit(start);
  if (reachable(start, [head]).has(upstream))
    return { repo: start, message: "Current branch is up to date." };
  if (reachable(start, [upstream]).has(head))
    return {
      repo: moveHead(start, upstream),
      message: "Fast-forward",
    };
  const ids = toReplay(start, head, upstream);
  if (ids.length === 0) return { repo: start, message: "Already up to date." };
  const moved = replay(moveHead(start, upstream), ids);
  return { repo: moved };
}

function cherryPick(repo: Repo, args: string[]): Result {
  const { rest } = split(args, []);
  if (rest.length === 0) fail("name the commits to copy");
  const ids = rest.map((ref) => resolve(repo, ref));
  const history = reachable(repo, [headCommit(repo)]);
  for (const id of ids)
    if (history.has(id)) fail(`${id} is already in HEAD's history`);
  return { repo: replay(repo, ids) };
}

function reset(repo: Repo, args: string[]): Result {
  const { rest } = split(args, ["--soft", "--mixed", "--hard"]);
  return { repo: moveHead(repo, resolve(repo, rest[0] ?? "HEAD")) };
}

function revert(repo: Repo, args: string[]): Result {
  const { rest } = split(args, []);
  if (!rest[0]) fail("name the commit to revert");
  const id = resolve(repo, rest[0]);
  if (!reachable(repo, [headCommit(repo)]).has(id))
    fail(`${id} is not in HEAD's history`);
  const made = nextId(repo);
  return {
    repo: addCommit(repo, made, [headCommit(repo)]),
    message: `${made} undoes ${id}`,
  };
}

function tag(repo: Repo, args: string[]): Result {
  const { flags, rest } = split(args, ["-d"]);
  const [name, target] = rest;
  if (!name) fail("name the tag");
  if (flags.has("-d")) {
    if (!repo.tags[name!]) fail(`tag ${name} not found`);
    const { [name!]: _gone, ...tags } = repo.tags;
    return { repo: { ...repo, tags } };
  }
  if (repo.tags[name!]) fail(`tag ${name} already exists`);
  const id = target ? resolve(repo, target) : headCommit(repo);
  return { repo: { ...repo, tags: { ...repo.tags, [name!]: id } } };
}

const COMMANDS: Record<string, (repo: Repo, args: string[]) => Result> = {
  commit,
  branch,
  switch: (repo, args) => switchTo(repo, args, false),
  checkout: (repo, args) => switchTo(repo, args, true),
  merge,
  rebase,
  "cherry-pick": cherryPick,
  reset,
  revert,
  tag,
};

export const COMMAND_NAMES = Object.keys(COMMANDS);

/** Words split on spaces, with single or double quotes grouping a message. */
function words(line: string): string[] {
  return [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(
    (match) => match[1] ?? match[2] ?? match[3]!,
  );
}

/** Runs one git command line against `repo`. */
export function apply(repo: Repo, line: string): Result {
  const [git, name, ...args] = words(line);
  try {
    if (git !== "git") fail("only git commands run here");
    if (!name) fail("git needs a command");
    const command =
      COMMANDS[name!] ?? fail(`git ${name} is not in this playground`);
    return command(repo, args);
  } catch (error) {
    if (error instanceof GitError) return { error: error.message };
    throw error;
  }
}

/** The commands of a line joined by `;` or `&&`. */
export function commands(line: string): string[] {
  return line
    .split(/;|&&/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Runs each command in turn, stopping at the first error. */
export function run(repo: Repo, line: string): Result {
  let current = repo;
  let message: string | undefined;
  for (const command of commands(line)) {
    const result = apply(current, command);
    if (!result.repo) return { error: `${command}: ${result.error}` };
    current = result.repo;
    message = result.message;
  }
  return { repo: current, message };
}

/** A commit's identity for comparing two graphs: a commit both share keeps its id, and a
 * new one is known by what it copies, if anything, and by its parents. Two routes to the
 * same graph then compare equal even when they number the new commits differently. */
function shape(repo: Repo, shared: Set<string>): (id: string) => string {
  const memo = new Map<string, string>();
  const key = (id: string): string => {
    const known = memo.get(id);
    if (known) return known;
    const root = base(id);
    const made = shared.has(id)
      ? id
      : `${root !== id && shared.has(root) ? root : "new"}(${parentsOf(repo, id).map(key).join(",")})`;
    memo.set(id, made);
    return made;
  };
  return key;
}

/** Whether `repo` reached `goal`: each of the goal's branches and tags, and HEAD, point to
 * an equal commit. The learner may keep extra branches. */
export function matches(repo: Repo, goal: Repo, start: Repo): boolean {
  const shared = new Set(start.commits.map(({ id }) => id));
  const mine = shape(repo, shared);
  const theirs = shape(goal, shared);
  const same = (want: Record<string, string>, have: Record<string, string>) =>
    Object.entries(want).every(
      ([name, id]) =>
        have[name] !== undefined && mine(have[name]) === theirs(id),
    );
  const headSame =
    "branch" in goal.head
      ? "branch" in repo.head && repo.head.branch === goal.head.branch
      : !("branch" in repo.head) &&
        mine(repo.head.commit) === theirs(goal.head.commit);
  return (
    headSame && same(goal.branches, repo.branches) && same(goal.tags, repo.tags)
  );
}

/** A `git playground` fence: `start:` commands that build the graph from one commit on
 * main, and for a challenge, `solution:` commands whose result is the goal, with a
 * `hint:`. Each line may repeat; its commands join in order. */
export type Scene = {
  start: Repo;
  goal?: Repo;
  solution?: string;
  hint?: string;
};

const KEYS = ["start", "solution", "hint"] as const;

/** Parses and runs a fence; throws with the fault when a line or command fails. */
export function scene(text: string): Scene {
  const lines: Record<(typeof KEYS)[number], string[]> = {
    start: [],
    solution: [],
    hint: [],
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const match = /^(\w+):\s*(.*)$/.exec(line);
    const key = match?.[1] as (typeof KEYS)[number] | undefined;
    if (!match || !key || !KEYS.includes(key))
      throw new Error(`"${line}" is not a start:, solution: or hint: line`);
    lines[key].push(match[2]!);
  }
  const start = run(INITIAL, lines.start.join(";"));
  if (!start.repo) throw new Error(`start: ${start.error}`);
  const hint = lines.hint.join(" ") || undefined;
  if (lines.solution.length === 0) {
    if (hint) throw new Error("a hint needs a solution: line");
    return { start: start.repo };
  }
  const solution = lines.solution.join("; ");
  const goal = run(start.repo, solution);
  if (!goal.repo) throw new Error(`solution: ${goal.error}`);
  if (matches(start.repo, goal.repo, start.repo))
    throw new Error("the solution leaves the graph as it starts");
  return { start: start.repo, goal: goal.repo, solution, hint };
}
