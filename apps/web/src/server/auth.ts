import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { HOST, ORIGIN } from "@learn/course/site";
import { plugins } from "./auth-schema";
import { clients, providers } from "./providers";

const DAY = 60 * 60 * 24;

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
