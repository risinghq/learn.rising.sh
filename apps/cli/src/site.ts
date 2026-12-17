import { ORIGIN } from "@learn/course/site";
import { Fail } from "./fail";

export function site(): string {
  return (process.env.RISING_SITE || ORIGIN).replace(/\/$/, "");
}

/** A `v` tag of this version publishes the release; CI refuses a tag that differs. */
export const VERSION = "0.0.1";

/** Cloudflare answers 403 to a client without its own user agent. */
const AGENT = `rising/${VERSION}`;

export type Call = { method?: string; body?: string; token?: string };

export type Reply = { status: number; ok: boolean; body: Uint8Array };

/**
 * Returns every status. A network failure is a Fail.
 *
 * scriptc types fetch's Response only at runtime, so callers get a Reply instead. scriptc reads
 * `scriptc-allow` only on the function's own line, which the formatter would break.
 */
// oxfmt-ignore
export async function call(path: string, how: Call = {}): Promise<Reply> { // scriptc-allow SC6107
  const headers: Record<string, string> = { "user-agent": AGENT };
  if (how.body !== undefined) headers["content-type"] = "application/json";
  if (how.token !== undefined) headers["authorization"] = `Bearer ${how.token}`;
  try {
    const response = await fetch(`${site()}${path}`, {
      method: how.method ?? "GET",
      headers,
      body: how.body,
    });
    const body = new Uint8Array(await response.arrayBuffer());
    return { status: response.status, ok: response.ok, body };
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    throw new Fail(`Could not reach ${site()}: ${why}`);
  }
}

/** A reply that is not JSON, such as a proxy's error page, is refused. */
export function json<T>(reply: Reply): T {
  try {
    return JSON.parse(new TextDecoder().decode(reply.body)) as T;
  } catch {
    throw refused(reply.status);
  }
}

export function refused(status: number): Fail {
  return new Fail(`${site()} answered ${status}. Try again later.`);
}
