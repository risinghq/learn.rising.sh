// The server middleware chain. createAPIHandler answers the GET/POST exports of route modules and
// passes every other request on to the page render.
import type { StartMiddleware } from "@solidjs/vite-plugin";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";
import { auth } from "./server/auth";
import { card } from "./server/courses";

/** Better Auth owns every path under /api/auth: sign-in, callbacks, sessions, the device flow. */
const authRoutes: StartMiddleware = (event, next) =>
  new URL(event.request.url).pathname.startsWith("/api/auth/")
    ? auth.handler(event.request)
    : next();

/**
 * Puts the page's language on `locals.lang` for Document.tsx, which writes `<html lang>` before
 * any page data streams: a course page takes its course's language, every other page Spanish.
 */
const pageLanguage: StartMiddleware = async (event, next) => {
  const slug = new URL(event.request.url).pathname.split("/")[1];
  const found = slug ? await card(slug) : undefined;
  event.locals.lang = found?.lang ?? "es";
  return next();
};

export default [
  authRoutes,
  createAPIHandler(routes),
  pageLanguage,
] satisfies StartMiddleware[];
