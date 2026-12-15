// Seeds the LOCAL database with learners in every certificate state and prints a session cookie
// for each, so a signed-in page can be opened without a GitHub or Google login. It refuses to run
// without --local: a fixture user must never reach the live database.
import { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

if (!process.argv.includes("--local")) {
  throw new Error("fixtures only seed the local database: pass --local");
}

const APP = fileURLToPath(new URL("..", import.meta.url));

const COURSE = "numerical-methods";
const COOKIE = "better-auth.session_token";
const DAY = 86_400_000;

function secret(): string {
  const vars = readFileSync(`${APP}.dev.vars`, "utf8");
  const line = vars
    .split("\n")
    .find((l) => l.startsWith("BETTER_AUTH_SECRET="));
  if (!line) throw new Error(".dev.vars holds no BETTER_AUTH_SECRET");
  return line.slice("BETTER_AUTH_SECRET=".length).trim().replace(/^"|"$/g, "");
}

/** better-auth signs the cookie as `token.base64(hmac-sha256(secret, token))`. */
async function cookieFor(token: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(token),
  );
  const signature = btoa(String.fromCharCode(...new Uint8Array(mac)));
  return `${COOKIE}=${encodeURIComponent(`${token}.${signature}`)}`;
}

const q = (value: string | null) =>
  value === null ? "null" : `'${value.replaceAll("'", "''")}'`;

type Fixture = {
  slug: string;
  name: string;
  solved: string[];
  credential?: { shared: boolean; revokedAt?: string };
};

const EXERCISES = [
  "find-root",
  "newton-root",
  "central-difference",
  "trapezoid",
  "simpson",
  "lagrange",
];

const FIXTURES: Fixture[] = [
  { slug: "fx-new", name: "New Learner", solved: [] },
  { slug: "fx-half", name: "Half Way", solved: EXERCISES.slice(0, 3) },
  {
    slug: "fx-ready",
    name: "Ready To Issue",
    solved: EXERCISES,
  },
  {
    slug: "fx-earned",
    name: "Earned Shared",
    solved: EXERCISES,
    credential: { shared: true },
  },
  {
    slug: "fx-private",
    name: "Earned Private",
    solved: EXERCISES,
    credential: { shared: false },
  },
  {
    slug: "fx-revoked",
    name: "Earned Revoked",
    solved: EXERCISES,
    credential: { shared: true, revokedAt: "2026-12-14T10:00:00.000Z" },
  },
  {
    slug: "fx-long",
    name: "Maria de los Angeles Fernandez-Villanueva de la Cruz y Quispe Huaman",
    solved: EXERCISES,
    credential: { shared: true },
  },
];

/** The local D1 is one sqlite file that `cf d1 query` cannot reach, so it is written directly. */
function localDatabase(): string {
  const dir = `${APP}.cloudflare/state/v3/d1/miniflare-D1DatabaseObject`;
  const files = readdirSync(dir).filter(
    (f) => f.endsWith(".sqlite") && f !== "metadata.sqlite",
  );
  if (files.length !== 1) {
    throw new Error(
      `expected one local D1 file in ${dir}; run mise run dev once`,
    );
  }
  return `${dir}/${files[0]}`;
}

function sql(statements: string[]) {
  const db = new Database(localDatabase());
  db.run("pragma foreign_keys = on");
  db.transaction(() => statements.forEach((s) => db.run(s)))();
  db.close();
}

const now = new Date().toISOString();
const expires = new Date(Date.now() + 30 * DAY).toISOString();
const statements = [`delete from "user" where id like 'fx-%'`];
const cookies: Promise<string>[] = [];

for (const f of FIXTURES) {
  const token = `${f.slug}-token-0123456789abcdef`;
  statements.push(
    `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values (${q(f.slug)}, ${q(f.name)}, ${q(`${f.slug}@example.test`)}, 1, ${q(now)}, ${q(now)})`,
    `insert into session (id, "userId", token, "expiresAt", "createdAt", "updatedAt") values (${q(`${f.slug}-session`)}, ${q(f.slug)}, ${q(token)}, ${q(expires)}, ${q(now)}, ${q(now)})`,
  );
  f.solved.forEach((exercise, i) => {
    const at = new Date(Date.UTC(2026, 11, 1, 12, i)).toISOString();
    statements.push(
      `insert into progress ("userId", course, exercise, revision, "solvedAt") values (${q(f.slug)}, ${q(COURSE)}, ${q(exercise)}, 'fixture', ${q(at)})`,
    );
  });
  if (f.credential) {
    statements.push(
      `insert into credential (id, "userId", course, name, title, level, lessons, exercises, revision, "issuedAt", shared, "revokedAt") values (${q(`${f.slug}-credential`)}, ${q(f.slug)}, ${q(COURSE)}, ${q(f.name)}, 'Numerical Methods', 'intermediate', 6, 6, 'fixture', '2026-12-01T12:11:00.000Z', ${f.credential.shared ? 1 : 0}, ${q(f.credential.revokedAt ?? null)})`,
    );
  }
  cookies.push(cookieFor(token).then((cookie) => `${f.slug}\t${cookie}`));
}

sql(statements);
console.log((await Promise.all(cookies)).join("\n"));
