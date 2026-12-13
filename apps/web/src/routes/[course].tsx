import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import {
  Show,
  createMemo,
  onSettled,
  type Accessor,
  type ParentProps,
} from "solid-js";
import { httpStatus } from "@solidjs/web";
import { CourseContext, type Progress } from "../course-context";
import { getLesson, getOutline } from "../lib/courses";
import { getSolved, refreshSolved } from "../lib/progress";
import NotFound from "./[...404]";

export const route = {
  preload: ({ params }) => void getOutline(params.course!),
} satisfies RouteDefinition;

export default function CourseLayout(
  props: ParentProps<RouteProps<"/:course">>,
) {
  const outline = createMemo(() => getOutline(props.params.course!));
  const progress = accountProgress(() => props.params.course!);
  return (
    <Show when={outline()} fallback={<Gone />}>
      {(found) => (
        <CourseContext
          value={{
            get outline() {
              return found();
            },
            lesson: async (id) =>
              (await getLesson(found().slug, found().revision, id)) ??
              undefined,
            get progress() {
              return progress();
            },
          }}
        >
          <Title>{found().title}</Title>
          <Meta name="description" content={found().summary} />
          {props.children}
        </CourseContext>
      )}
    </Show>
  );
}

/**
 * The signed-in learner's progress, or undefined when nobody is signed in. A solve arrives
 * from the terminal, so the page asks again whenever the learner comes back to the tab.
 */
function accountProgress(
  slug: Accessor<string>,
): Accessor<Progress | undefined> {
  const names = createMemo(() => getSolved(slug()));
  const solved = createMemo<ReadonlySet<string>>(() => new Set(names() ?? []));
  const refresh = () => refreshSolved(slug());
  const progress: Progress = { solved, refresh };
  const onVisible = () => {
    if (document.visibilityState === "visible") refresh();
  };
  onSettled(() => {
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  });
  return () => (names() ? progress : undefined);
}

function Gone() {
  httpStatus(404);
  return <NotFound />;
}
