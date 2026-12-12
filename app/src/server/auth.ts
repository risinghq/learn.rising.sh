// Accounts: Better Auth on the D1 database, served at /api/auth/* by src/middleware.ts. The site
// signs in with a cookie and the terminal with a bearer token from the device flow.
import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { plugins } from "./auth-schema";

const HOST = "learn.rising.sh";
const DAY = 60 * 60 * 24;

export const auth = betterAuth({
  database: env.DB,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: {
    allowedHosts: [HOST, "localhost:*"],
    fallback: `https://${HOST}`,
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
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

/** The signed-in learner of a request, by cookie or bearer token, or null. */
export function sessionOf(headers: Headers): Promise<Session | null> {
  return auth.api.getSession({ headers });
}
