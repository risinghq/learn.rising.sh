import { env } from "cloudflare:workers";

// Secrets that cloudflare.config.ts leaves undeclared, so the Worker may lack them.
const optional = env as unknown as Partial<Record<string, string>>;

export const clients = {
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
