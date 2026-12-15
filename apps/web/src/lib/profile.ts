import { query } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { auth, sessionOf } from "../server/auth";
import { credentialsOf, type Credential } from "../server/credentials";
import { activityOf, type Activity } from "../server/progress";
import { PROVIDER_NAMES, type Provider } from "./account";

export type Profile = {
  name: string;
  image: string | null;
  provider: Provider | null;
  activity: Activity;
  credentials: Credential[];
};

/** Null when nobody is signed in. */
export const getProfile = query(async (): Promise<Profile | null> => {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return null;
  const [accounts, activity, credentials] = await Promise.all([
    auth.api.listUserAccounts({ headers }),
    activityOf(session.user.id),
    credentialsOf(session.user.id),
  ]);
  const linked = accounts
    .map((account) => account.providerId)
    .find((id): id is Provider => id in PROVIDER_NAMES);
  return {
    name: session.user.name || session.user.email,
    image: session.user.image ?? null,
    provider: linked ?? null,
    activity,
    credentials: credentials.filter((item) => item.revokedAt === null),
  };
}, "profile");
