import { env } from "cloudflare:workers";
import { PAGE, VALUE_MAX, type Change, type Row } from "../lib/saved";

const KEY = /^[a-z0-9-]{1,64}\/(bookmark|note|answer)\/[\w./:-]{1,200}$/;
const ROWS_MAX = 5000;

function valid(change: Change): boolean {
  return (
    KEY.test(change.key) &&
    Number.isSafeInteger(change.changedAt) &&
    (change.value === null ||
      (typeof change.value === "string" && change.value.length <= VALUE_MAX))
  );
}

/** Stores each change that is newer than the row it replaces. */
export async function store(
  userId: string,
  changes: readonly Change[],
): Promise<void> {
  if (changes.length > PAGE || !changes.every(valid))
    throw new Error("invalid changes");
  const held = await env.DB.prepare(
    `select count(*) as rows from saved where "userId" = ?`,
  )
    .bind(userId)
    .first<{ rows: number }>();
  if ((held?.rows ?? 0) + changes.length > ROWS_MAX)
    throw new Error("too many saved items");
  const now = Date.now();
  const put = env.DB.prepare(
    `insert into saved ("userId", "key", "value", "changedAt", "rev")
     values (?1, ?2, ?3, ?4,
       (select coalesce(max("rev"), 0) + 1 from saved where "userId" = ?1))
     on conflict ("userId", "key") do update set
       "value" = excluded."value",
       "changedAt" = excluded."changedAt",
       "rev" = excluded."rev"
     where excluded."changedAt" > saved."changedAt"`,
  );
  // A device whose clock runs ahead must not win over every later edit.
  await env.DB.batch(
    changes.map(({ key, value, changedAt }) =>
      put.bind(userId, key, value, Math.min(changedAt, now)),
    ),
  );
}

/** At most one page of rows newer than `rev`, oldest first. */
export async function savedSince(userId: string, rev: number): Promise<Row[]> {
  const { results } = await env.DB.prepare(
    `select "key", "value", "changedAt", "rev" from saved
     where "userId" = ? and "rev" > ? order by "rev" limit ?`,
  )
    .bind(userId, rev, PAGE)
    .all<Row>();
  return results;
}
