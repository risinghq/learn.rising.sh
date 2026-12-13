import { courseHref, useReader } from "./reader";
import { Shell } from "./Shell";

/** An address inside the course that leads to no lesson or exercise. */
export function Missing() {
  return (
    <Shell>
      <MissingText />
    </Shell>
  );
}

/** The missing page's card, for a page whose frame is already drawn. */
export function MissingText() {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <article class="read">
      <div class="missing">
        <h1>{words().missing}</h1>
        <p>{words().missingHelp(reader.course.title)}</p>
        <a class="missing-back" href={courseHref(reader.base)}>
          ← {words().toCourse}
        </a>
      </div>
    </article>
  );
}
