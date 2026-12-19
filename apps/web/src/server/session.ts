import type { Session } from "./auth";

/** Whether the request can carry a session. Better Auth names its cookie `*.session_token`. */
function hasCredentials(headers: Headers): boolean {
  return (
    headers.has("authorization") ||
    (headers.get("cookie") ?? "").includes("session_token")
  );
}

/**
 * By cookie or bearer token. Null when nobody is signed in. Better Auth loads on first use, so a
 * request with no credentials never pays for it.
 */
export async function sessionOf(headers: Headers): Promise<Session | null> {
  if (!hasCredentials(headers)) return null;
  const { auth } = await import("./auth");
  return auth.api.getSession({ headers });
}

export async function authOf() {
  return (await import("./auth")).auth;
}
