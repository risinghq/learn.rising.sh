import { httpStatus } from "@solidjs/web";
import { courseHref } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { Shell } from "./Shell";

export function Missing() {
  return (
    <Shell>
      <MissingText />
    </Shell>
  );
}

export function MissingText() {
  httpStatus(404);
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
