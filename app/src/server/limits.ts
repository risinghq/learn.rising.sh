// Request limits on the Workers rate-limit bindings. A binding counts per Cloudflare location
// and may let a burst through, so a limit stops floods; it is no exact quota.
import { env } from "cloudflare:workers";

/** The 429 to return when `key` has spent its allowance on `limiter`, otherwise undefined. */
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

/**
 * Sign-in requests counted per client IP. The device token poll is left out: Better Auth already
 * paces it per device code with slow_down, and a classroom behind one IP polls many codes at once.
 */
export function refuseSignIn(request: Request): Promise<Response | undefined> {
  const path = new URL(request.url).pathname;
  if (request.method !== "POST" || path === "/api/auth/device/token")
    return Promise.resolve(undefined);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  return refuse(env.SIGN_IN_LIMIT, ip);
}

/** Result posts counted per learner, so the terminal's offline queue backs off on a 429. */
export function refuseResult(userId: string): Promise<Response | undefined> {
  return refuse(env.RESULTS_LIMIT, userId);
}
