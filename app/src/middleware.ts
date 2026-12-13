// The server middleware chain. createAPIHandler answers the GET/POST exports of route modules and
// passes every other request on to the page render.
import type { StartMiddleware } from "@solidjs/vite-plugin";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";
import { auth } from "./server/auth";
import { refuseSignIn } from "./server/limits";

/** Better Auth owns every path under /api/auth: sign-in, callbacks, sessions, the device flow. */
const authRoutes: StartMiddleware = async (event, next) => {
  if (!new URL(event.request.url).pathname.startsWith("/api/auth/"))
    return next();
  return (await refuseSignIn(event.request)) ?? auth.handler(event.request);
};

export default [
  authRoutes,
  createAPIHandler(routes),
] satisfies StartMiddleware[];
