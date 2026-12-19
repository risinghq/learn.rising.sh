import { query } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { authOf, sessionOf } from "../server/session";
import { credentialsOf, type Credential } from "../server/credentials";
import { PROVIDER_NAMES, type Provider } from "./account";

export type Profile = {
  name: string;
  image: string | null;
  provider: Provider | null;
  /** When the account was created, as an ISO date. */
  joined: string;
  credentials: Credential[];
};

/** Null when nobody is signed in. */
export const getProfile = query(async (): Promise<Profile | null> => {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return null;
  const [accounts, credentials] = await Promise.all([
    authOf().then((auth) => auth.api.listUserAccounts({ headers })),
    credentialsOf(session.user.id),
  ]);
  const linked = accounts
    .map((account) => account.providerId)
    .find((id): id is Provider => id in PROVIDER_NAMES);
  return {
    name: session.user.name || session.user.email,
    image: session.user.image ?? null,
    provider: linked ?? null,
    joined: new Date(session.user.createdAt).toISOString(),
    credentials: credentials.filter((item) => item.revokedAt === null),
  };
}, "profile");
