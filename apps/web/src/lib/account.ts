import { query } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { providers, type Provider } from "../server/providers";
import { authOf, sessionOf } from "../server/session";

export type { Provider };

export type Learner = {
  name: string;
  image: string | null;
  provider: Provider | null;
};

export type Account = { learner: Learner | null; providers: Provider[] };

export const PROVIDER_NAMES: Record<Provider, string> = {
  github: "GitHub",
  google: "Google",
};

export const getAccount = query(async (): Promise<Account> => {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return { learner: null, providers };
  const accounts = await (await authOf()).api.listUserAccounts({ headers });
  const linked = accounts
    .map((account) => account.providerId)
    .find((id): id is Provider => id in PROVIDER_NAMES);
  return {
    learner: {
      name: session.user.name || session.user.email,
      image: session.user.image ?? null,
      provider: linked ?? null,
    },
    providers,
  };
}, "account");

export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters =
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : name.slice(0, 2);
  return letters.toUpperCase();
}

/** The provider sends the learner back to `returnTo`. */
export async function signIn(provider: Provider, returnTo: string) {
  const response = await fetch("/api/auth/sign-in/social", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ provider, callbackURL: returnTo }),
  });
  const { url } = (await response.json()) as { url?: string };
  if (url) location.assign(url);
}

export async function signOut() {
  await fetch("/api/auth/sign-out", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  location.reload();
}
