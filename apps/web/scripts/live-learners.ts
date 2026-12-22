// Learners that exist on the live site for the length of one test run. The operator's Cloudflare
// login is the only credential: the Worker has no route, password or flag for them.
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";
import { ORIGIN } from "@learn/course/site";
import config from "../cloudflare.config";

const PROFILE = "risinghq";
const HOUR = 3_600_000;

/** Better Auth's own ids hold no `-`, and nobody can receive mail at a reserved `.test` address,
 * so a real learner matches neither half. */
const OURS = `id like 'test-%' and email like 'test-%@example.test'`;

/** Counts the rows each table holds for the learners in the JSON list `?1`. */
const LEFT = Object.entries({
  user: "id",
  session: '"userId"',
  progress: '"userId"',
  credential: '"userId"',
  saved: '"userId"',
})
  .map(
    ([table, owner]) =>
      `select '${table}' as "table", count(*) as rows from "${table}" where ${owner} in (select value from json_each(?1))`,
  )
  .join(" union all ");

type Statement = { sql: string; params?: string[] };
type Row = Record<string, string | number>;

async function d1(batch: Statement[]): Promise<Row[][]> {
  const id = config.worker.env.DB.id;
  if (!id) throw new Error("cloudflare.config.ts gives the DB binding no id");
  const { stdout } = await promisify(execFile)("cf", [
    "d1",
    "query",
    id,
    `--profile=${PROFILE}`,
    `--batch=${JSON.stringify(batch)}`,
  ]);
  return (JSON.parse(stdout) as { results: Row[] }[]).map((r) => r.results);
}

/**
 * Trades the session token for the cookie a browser would hold. The bearer plugin accepts the bare
 * token, and Better Auth sends a signed cookie back only when it renews the session, which it does
 * for one this close to its expiry.
 */
async function cookieFor(token: string): Promise<string> {
  const answer = await fetch(`${ORIGIN}/api/auth/get-session`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const cookie = answer.headers
    .getSetCookie()
    .map((line) => line.split(";", 1)[0]!)
    .find((pair) => pair.split("=", 1)[0]!.endsWith("session_token"));
  if (!cookie)
    throw new Error(`get-session answered ${answer.status} with no cookie`);
  return cookie;
}

/** The learners of one run. `remove` is safe to call whatever `create` managed to do. */
export class LiveLearners {
  private readonly ids: string[];

  constructor(private readonly slugs: string[]) {
    this.ids = slugs.map(() => `test-${randomUUID()}`);
  }

  /** Gives one `slug<TAB>cookie` line per learner, as `scripts/fixtures.ts` does. */
  async create(): Promise<string> {
    const now = new Date();
    const at = now.toISOString();
    const soon = new Date(now.getTime() + HOUR).toISOString();
    const users = this.ids.map((id) => ({
      sql: `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values (?, 'Test Learner', ?, 0, ?, ?)`,
      params: [id, `${id}@example.test`, at, at],
    }));
    // SQLite makes the token, so no process list or shell history ever shows it.
    const sessions = this.ids.map((id) => ({
      sql: `insert into session (id, "userId", token, "expiresAt", "createdAt", "updatedAt") values (?, ?, lower(hex(randomblob(32))), ?, ?, ?) returning token`,
      params: [id, id, soon, at, at],
    }));
    const made = (await d1([...users, ...sessions])).slice(users.length);
    const cookies = await Promise.all(
      made.map((rows) => cookieFor(String(rows[0]!.token))),
    );
    return this.slugs.map((slug, i) => `${slug}\t${cookies[i]}`).join("\n");
  }

  /**
   * Deletes this run's learners, and any that a killed run left over an hour ago. Their sessions,
   * progress and saved work go with them. Fails when a row of this run is still there.
   */
  async remove(): Promise<void> {
    const ids = JSON.stringify(this.ids);
    const stale = new Date(Date.now() - HOUR).toISOString();
    const [, left] = await d1([
      {
        sql: `delete from "user" where ${OURS} and (id in (select value from json_each(?)) or "createdAt" < ?)`,
        params: [ids, stale],
      },
      { sql: LEFT, params: [ids] },
    ]);
    const kept = left!.filter(({ rows }) => rows !== 0);
    if (kept.length > 0)
      throw new Error(`test learners remain: ${JSON.stringify(kept)}`);
  }
}
