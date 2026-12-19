import { query } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { APIError } from "better-auth/api";
import { providers, type Provider } from "../server/providers";
import { authOf, sessionOf } from "../server/session";

export type DeviceState =
  | { kind: "signed-out"; providers: Provider[] }
  | { kind: "ask"; name: string }
  | { kind: "pending"; name: string; code: string }
  | { kind: "done" | "invalid" | "expired"; name: string };

/** A code as the learner may type it: any case, with a dash or spaces. */
export function cleanCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Reading a code while signed in claims it for this account, which alone may approve it then. */
export const getDevice = query(async (code: string): Promise<DeviceState> => {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return { kind: "signed-out", providers };
  const name = session.user.name || session.user.email;
  if (!code) return { kind: "ask", name };
  try {
    const found = await (
      await authOf()
    ).api.deviceVerify({
      query: { user_code: code },
      headers,
    });
    // A code another account claimed first comes back without its client.
    return found.status === "pending" && "client_id" in found
      ? { kind: "pending", name, code: found.user_code }
      : { kind: "done", name };
  } catch (error) {
    if (!(error instanceof APIError)) throw error;
    const expired =
      (error.body as { error?: string } | undefined)?.error === "expired_token";
    return { kind: expired ? "expired" : "invalid", name };
  }
}, "device");
