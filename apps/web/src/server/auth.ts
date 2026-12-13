import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { HOST, ORIGIN } from "@learn/course/site";
import { plugins } from "./auth-schema";

const DAY = 60 * 60 * 24;

// Secrets that cloudflare.config.ts leaves undeclared, so the Worker may lack them.
const optional = env as unknown as Partial<Record<string, string>>;

const clients = {
  github: {
    clientId: env.GITHUB_CLIENT_ID,
    clientSecret: env.GITHUB_CLIENT_SECRET,
  },
  google: {
    clientId: optional.GOOGLE_CLIENT_ID ?? "",
    clientSecret: optional.GOOGLE_CLIENT_SECRET ?? "",
  },
};

export type Provider = keyof typeof clients;

export const providers = (Object.keys(clients) as Provider[]).filter(
  (name) => clients[name].clientId && clients[name].clientSecret,
);

export const auth = betterAuth({
  database: env.DB,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: {
    allowedHosts: [HOST, "localhost:*"],
    fallback: ORIGIN,
  },
  socialProviders: Object.fromEntries(
    providers.map((name) => [name, clients[name]]),
  ),
  // A learner signs in on the terminal once and keeps working for weeks; each use renews it.
  session: { expiresIn: 60 * DAY, updateAge: DAY },
  plugins,
  advanced: {
    // A Worker request carries the client address here, not in X-Forwarded-For, and the rate
    // limiter keys on it.
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
  },
});

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

/** By cookie or bearer token. Null when nobody is signed in. */
export function sessionOf(headers: Headers): Promise<Session | null> {
  return auth.api.getSession({ headers });
}
