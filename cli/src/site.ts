// The one place `rising` talks to learn.rising.sh. RISING_SITE points at another copy, such as
// a preview deploy or a local dev server.

import { Fail } from "./fail";
import { say, userLang } from "./messages";

export const SITE = (
  process.env.RISING_SITE || "https://learn.rising.sh"
).replace(/\/$/, "");

export const VERSION = "0.0.0";

/** Cloudflare answers 403 to a client without its own user agent. */
const AGENT = `rising/${VERSION}`;

export type Call = { method?: string; body?: string; token?: string };

export type Reply = { status: number; ok: boolean; body: Uint8Array };

/**
 * The answer to `path`, whatever its status; a network failure is a Fail.
 *
 * scriptc types fetch's Response only at runtime, so the Response stays in here and callers get
 * a typed Reply. scriptc reads `scriptc-allow` only on the function's own line, and the formatter
 * would move it into the body.
 */
// oxfmt-ignore
export async function call(path: string, how: Call = {}): Promise<Reply> { // scriptc-allow SC6107
  const headers: Record<string, string> = { "user-agent": AGENT };
  if (how.body !== undefined) headers["content-type"] = "application/json";
  if (how.token !== undefined) headers["authorization"] = `Bearer ${how.token}`;
  try {
    const response = await fetch(`${SITE}${path}`, {
      method: how.method ?? "GET",
      headers,
      body: how.body,
    });
    const body = new Uint8Array(await response.arrayBuffer());
    return { status: response.status, ok: response.ok, body };
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    throw new Fail(say(userLang(), "unreachable", { site: SITE, why }));
  }
}

/** The reply's body as JSON. */
export function json<T>(reply: Reply): T {
  return JSON.parse(new TextDecoder().decode(reply.body)) as T;
}

/** A Fail for a status the caller does not handle. */
export function refused(status: number): Fail {
  return new Fail(say(userLang(), "site_error", { site: SITE, code: status }));
}
