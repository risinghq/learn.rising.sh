// The server middleware chain. createAPIHandler answers the GET/POST exports of route modules and
// passes every other request on to the page render.
import type { StartMiddleware } from "@solidjs/vite-plugin";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";
import { card } from "./server/courses";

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
  createAPIHandler(routes),
  pageLanguage,
] satisfies StartMiddleware[];
