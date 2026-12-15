import { env } from "cloudflare:workers";

export type Credential = {
  id: string;
  course: string;
  name: string;
  title: string;
  level: string;
  lessons: number;
  exercises: number;
  revision: string;
  issuedAt: string;
  shared: boolean;
  revokedAt: string | null;
};

type Row = Omit<Credential, "shared"> & { shared: number };

const COLUMNS = `id, course, name, title, level, lessons, exercises, revision, "issuedAt", shared, "revokedAt"`;

function read(row: Row | null): Credential | null {
  return row && { ...row, shared: row.shared === 1 };
}

/** 96 random bits as 16 URL-safe characters: the public address cannot be guessed. */
function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_");
}

export type Issue = Pick<
  Credential,
  | "course"
  | "name"
  | "title"
  | "level"
  | "lessons"
  | "exercises"
  | "revision"
  | "issuedAt"
>;

/** The learner's credential for the course, issued now when there is none. The first issue stays. */
export async function issueCredential(
  userId: string,
  issue: Issue,
): Promise<Credential> {
  await env.DB.prepare(
    `insert into credential
       (id, "userId", course, name, title, level, lessons, exercises, revision, "issuedAt")
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) on conflict do nothing`,
  )
    .bind(
      newId(),
      userId,
      issue.course,
      issue.name,
      issue.title,
      issue.level,
      issue.lessons,
      issue.exercises,
      issue.revision,
      issue.issuedAt,
    )
    .run();
  const row = await env.DB.prepare(
    `select ${COLUMNS} from credential where "userId" = ? and course = ?`,
  )
    .bind(userId, issue.course)
    .first<Row>();
  return read(row)!;
}

export async function credentialOf(
  userId: string,
  course: string,
): Promise<Credential | null> {
  const row = await env.DB.prepare(
    `select ${COLUMNS} from credential where "userId" = ? and course = ?`,
  )
    .bind(userId, course)
    .first<Row>();
  return read(row);
}

/** Every credential the learner earned, newest first. */
export async function credentialsOf(userId: string): Promise<Credential[]> {
  const { results } = await env.DB.prepare(
    `select ${COLUMNS} from credential where "userId" = ? order by "issuedAt" desc`,
  )
    .bind(userId)
    .all<Row>();
  return results.map((row) => read(row)!);
}

/** Null when no credential has this id or its owner stopped sharing it. */
export async function sharedCredential(id: string): Promise<Credential | null> {
  const row = await env.DB.prepare(
    `select ${COLUMNS} from credential where id = ? and shared = 1`,
  )
    .bind(id)
    .first<Row>();
  return read(row);
}

export async function renameCredential(
  userId: string,
  course: string,
  name: string,
): Promise<void> {
  await env.DB.prepare(
    `update credential set name = ? where "userId" = ? and course = ?`,
  )
    .bind(name, userId, course)
    .run();
}

export async function shareCredential(
  userId: string,
  course: string,
  shared: boolean,
): Promise<void> {
  await env.DB.prepare(
    `update credential set shared = ? where "userId" = ? and course = ?`,
  )
    .bind(shared ? 1 : 0, userId, course)
    .run();
}
