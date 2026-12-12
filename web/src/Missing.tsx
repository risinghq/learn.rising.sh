import { courseHref, useReader } from "./reader";
import { Shell } from "./Shell";

/** An address inside the course that leads to no lesson or exercise. */
export function Missing() {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <Shell>
      <article class="read">
        <div class="missing">
          <h1>{words().missing}</h1>
          <p>{words().missingHelp(reader.course.title)}</p>
          <a class="btn btn-secondary" href={courseHref(reader.base)}>
            ← {words().toCourse}
          </a>
        </div>
      </article>
    </Shell>
  );
}
