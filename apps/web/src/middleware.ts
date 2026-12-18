import { newAddress, oldLesson } from "@learn/course/addresses";
import type { StartMiddleware } from "@solidjs/vite-plugin";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";
import { auth } from "./server/auth";
import { liveOutline } from "./server/courses";
import { refuseSignIn } from "./server/limits";

const authRoutes: StartMiddleware = async (event, next) => {
  if (!new URL(event.request.url).pathname.startsWith("/api/auth/"))
    return next();
  return (await refuseSignIn(event.request)) ?? auth.handler(event.request);
};

/** Search engines and bookmarks still hold addresses of the first site. */
const oldAddresses: StartMiddleware = async (event, next) => {
  const url = new URL(event.request.url);
  const old = oldLesson(url);
  if (!old) return next();
  const to = newAddress(old, await liveOutline(old.slug));
  return Response.redirect(new URL(to, url), 301);
};

export default [
  oldAddresses,
  authRoutes,
  createAPIHandler(routes),
] satisfies StartMiddleware[];
