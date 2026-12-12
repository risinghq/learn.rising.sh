// A prerendered page of one course on learn.rising.sh. The HTML is already there; hydrating it
// with the same course data makes it interactive and lets the router take over navigation.
import "../styles/index.css";
import { hydrate } from "@solidjs/web";
import { app } from "../App";
import type { Course } from "../course";

const slug = location.pathname.split("/")[1]!;

fetch(`/${slug}/course.json`)
  .then((response) => {
    if (!response.ok)
      throw new Error(`/${slug}/course.json answered ${response.status}`);
    return response.json() as Promise<Course>;
  })
  .then(
    (course) =>
      hydrate(
        app({ course, base: `/${slug}`, local: false }),
        document.getElementById("app")!,
      ),
    // The prerendered page stays readable without it.
    (error: unknown) => console.error(error),
  );
