import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Show, createMemo, type ParentProps } from "solid-js";
import type { Lesson, Outline } from "../lib/course";
import { CourseContext } from "../lib/course-context";
import { getLesson, getOutline } from "../lib/courses";
import { accountProgress } from "../lib/progress";
import { NotFound } from "../components/Missing";

export const route = {
  preload: ({ params }) => void preloadCourse(params.course!, params.lesson),
} satisfies RouteDefinition;

async function preloadCourse(course: string, lesson?: string) {
  const courses = await import("../lib/courses");
  const outline = await courses.getOutline(course);
  if (outline && lesson)
    void courses.getLesson(outline.slug, outline.revision, lesson);
}

const key = (course: Outline, id: string) =>
  `${course.slug}/${course.revision}/${id}`;

async function load(course: Outline, id: string): Promise<Lesson | undefined> {
  return (await getLesson(course.slug, course.revision, id)) ?? undefined;
}

export default function CourseLayout(
  props: ParentProps<RouteProps<"/:course">>,
) {
  const outline = createMemo(() => getOutline(props.params.course!));
  const progress = accountProgress(() => props.params.course!);
  const shown = new Map<string, Lesson>();
  return (
    <Show when={outline()} fallback={<NotFound />}>
      {(found) => (
        <CourseContext
          value={{
            get outline() {
              return found();
            },
            lesson: (id) => shown.get(key(found(), id)) ?? load(found(), id),
            keep: (course, lesson) =>
              void shown.set(key(course, lesson.id), lesson),
            get progress() {
              return progress();
            },
          }}
        >
          {props.children}
        </CourseContext>
      )}
    </Show>
  );
}
