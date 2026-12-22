import { newAddress, oldLesson } from "@learn/course/addresses";
import type { StartMiddleware } from "@solidjs/vite-plugin";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";
import { keptAsset, liveOutline } from "./server/courses";
import { refuseSignIn } from "./server/limits";
import { authOf } from "./server/session";

const authRoutes: StartMiddleware = async (event, next) => {
  if (!new URL(event.request.url).pathname.startsWith("/api/auth/"))
    return next();
  return (
    (await refuseSignIn(event.request)) ??
    (await authOf()).handler(event.request)
  );
};

/**
 * Cloudflare answers for the files of this build, so a request that gets here wants a file of
 * another one: from a tab opened before a deploy, or while a deploy is still spreading.
 */
const otherBuilds: StartMiddleware = async (event, next) => {
  const { pathname } = new URL(event.request.url);
  if (!pathname.startsWith("/assets/")) return next();
  return keptAsset(pathname.slice("/assets/".length));
};

/** Search engines and bookmarks still hold addresses of the first site. */
const oldAddresses: StartMiddleware = async (event, next) => {
  const url = new URL(event.request.url);
  const old = oldLesson(url);
  if (!old) return next();
  const to = newAddress(old, await liveOutline(old.slug));
  return Response.redirect(new URL(to, url), 301);
};

/** Worker time for the whole request, so a slow first byte can be split into Worker and network. */
const serverTiming: StartMiddleware = async (event, next) => {
  const start = performance.now();
  const response = await next();
  if (!(response instanceof Response) || response.status === 101)
    return response;
  const headers = new Headers(response.headers);
  headers.append(
    "Server-Timing",
    `worker;dur=${Math.round(performance.now() - start)}`,
  );
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export default [
  serverTiming,
  otherBuilds,
  oldAddresses,
  authRoutes,
  createAPIHandler(routes),
] satisfies StartMiddleware[];
