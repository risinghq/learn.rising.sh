import { courseHref } from "./course";
import { useCourse } from "./course-context";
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
  const course = useCourse();
  return (
    <article class="read">
      <div class="missing">
        <h1>This page doesn't exist.</h1>
        <p>
          The address doesn't lead to any lesson or exercise in{" "}
          {course.outline.title}.
        </p>
        <a class="missing-back" href={courseHref(course.outline.slug)}>
          ← Back to the course
        </a>
      </div>
    </article>
  );
}
