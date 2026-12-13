import { env } from "cloudflare:workers";

async function refuse(
  limiter: RateLimit,
  key: string,
): Promise<Response | undefined> {
  const { success } = await limiter.limit({ key });
  if (success) return undefined;
  return Response.json(
    { error: "too many requests" },
    { status: 429, headers: { "retry-after": "60" } },
  );
}

/** The device token poll is left out: Better Auth paces it per code with slow_down, and a
 * classroom behind one IP polls many codes at once. */
export function refuseSignIn(request: Request): Promise<Response | undefined> {
  const path = new URL(request.url).pathname;
  if (request.method !== "POST" || path === "/api/auth/device/token")
    return Promise.resolve(undefined);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  return refuse(env.SIGN_IN_LIMIT, ip);
}

export function refuseResult(userId: string): Promise<Response | undefined> {
  return refuse(env.RESULTS_LIMIT, userId);
}
