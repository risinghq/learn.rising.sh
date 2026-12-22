// What the live site stores and serves, read with the operator's Cloudflare login through `cf`.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { HOST } from "@learn/course/site";
import config from "../cloudflare.config";

const ZONE = "5feb62bd6b467e7ad835354943fcc8e6";

type Statement = { sql: string; params?: string[] };
type Row = Record<string, string | number>;

async function cf(...args: string[]): Promise<unknown> {
  const { stdout } = await promisify(execFile)("cf", [
    ...args,
    "--profile=risinghq",
  ]);
  return JSON.parse(stdout);
}

/** Gives the rows of each statement on the live database, in order. */
export async function d1(batch: Statement[]): Promise<Row[][]> {
  const id = config.worker.env.DB.id;
  if (!id) throw new Error("cloudflare.config.ts gives the DB binding no id");
  const answer = await cf(
    "d1",
    "query",
    id,
    `--batch=${JSON.stringify(batch)}`,
  );
  return (answer as { results: Row[] }[]).map((r) => r.results);
}

/** Requests visitors made to the live site since `from`, by path. Cloudflare samples them. */
export async function requests(
  from: Date,
  which: string,
): Promise<{ path: string; count: number }[]> {
  // The dataset lists a request the Worker answers a second time, under another source.
  const sql = `select clientRequestPath as path, sum(sampleInterval) as count
    from events.httpRequests
    where clientRequestHttpHost = '${HOST}' and requestSource = 'eyeball'
      and edgeResponseStatus = 200 and ${which}
    group by clientRequestPath limit 1000`;
  const answer = await cf(
    "sql",
    "query",
    sql,
    `--scope-zone=${ZONE}`,
    `--time-since=${from.toISOString()}`,
    `--time-until=${new Date().toISOString()}`,
  );
  const { data } = answer as { data: { path: string; count: number }[] };
  return data.map(({ path, count }) => ({ path, count: Number(count) }));
}
