import { homedir } from "node:os";
import { delimiter, join } from "node:path";

export type Environment = Record<string, string>;

export type Ran = {
  /** Null when the program was killed. */
  code: number | null;
  stdout: string;
  stderr: string;
};

/** The part of `rising test --json` the verifier reads. */
export type Result = {
  passed: boolean;
  tests: { name: string; passed: boolean; message: string | null }[];
  error: string | null;
};

export async function spawn(
  command: string[],
  options: { cwd?: string; env: Environment; timeout?: number },
): Promise<Ran> {
  const child = Bun.spawn(command, {
    ...options,
    stdin: "ignore",
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { code: child.signalCode ? null : code, stdout, stderr };
}

function miseData(): string {
  return (
    process.env.MISE_DATA_DIR ||
    join(
      process.env.XDG_DATA_HOME || join(homedir(), ".local", "share"),
      "mise",
    )
  );
}

/** The course's pinned tools from mise, then the system. Whatever else mise
 * installed on this machine stays out, so the picker and every course job see the
 * same programs and compute the same ledger keys. */
export async function toolPath(pinned: string[]): Promise<string> {
  const data = miseData();
  const system = (process.env.PATH ?? "")
    .split(delimiter)
    .filter((entry) => entry && !entry.startsWith(data));
  if (pinned.length === 0) return system.join(delimiter);
  const done = await spawn(["mise", "bin-paths", ...pinned], {
    env: inherited(),
  });
  if (done.code !== 0)
    throw failure(`mise bin-paths ${pinned.join(" ")}`, done);
  const tools = done.stdout.split("\n").filter(Boolean);
  return [...tools, ...system].join(delimiter);
}

export function inherited(): Environment {
  const env: Environment = {};
  for (const [name, value] of Object.entries(process.env))
    if (value !== undefined) env[name] = value;
  return env;
}

function failure(what: string, done: Ran): Error {
  return new Error(`${what} exited ${done.code}\n${done.stderr.trim()}`);
}

/** The shipped `rising` binary, reading courses from `store`. */
export class Rising {
  constructor(
    private readonly binary: string,
    private readonly store: string,
    private readonly base: Environment,
  ) {}

  /** Progress, sign-in and downloads under `home`, so parallel runs never share
   * them and no run reaches the site. The cache stays shared for the runtimes. */
  env(home: string): Environment {
    return {
      ...this.base,
      RISING_COURSES: this.store,
      XDG_STATE_HOME: join(home, "state"),
      XDG_CONFIG_HOME: join(home, "config"),
      XDG_DATA_HOME: join(home, "data"),
    };
  }

  async pull(
    slug: string,
    name: string,
    cwd: string,
    env: Environment,
  ): Promise<string> {
    const done = await this.spawn(["pull", `${slug}/${name}`], cwd, env);
    if (done.code !== 0) throw failure(`rising pull ${slug}/${name}`, done);
    return join(cwd, slug, name);
  }

  async test(target: string, env: Environment): Promise<Result> {
    const done = await this.spawn(["test", "--json"], target, env);
    try {
      return JSON.parse(done.stdout) as Result;
    } catch {
      throw failure("rising test", done);
    }
  }

  run(
    slug: string,
    args: string[],
    cwd: string,
    env: Environment,
    timeout?: number,
  ): Promise<Ran> {
    return this.spawn(["run", "--course", slug, ...args], cwd, env, timeout);
  }

  private spawn(
    args: string[],
    cwd: string,
    env: Environment,
    timeout?: number,
  ): Promise<Ran> {
    return spawn([this.binary, ...args], { cwd, env, timeout });
  }
}
