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
import { getLesson, getOutline } from "../lib/courses";
import { getSolved, refreshSolved } from "../lib/progress";
import { PublicReader, type Progress } from "../reader";
import NotFound from "./[...404]";

export const route = {
  preload: ({ params }) => void getOutline(params.course!),
} satisfies RouteDefinition;

/** Every page of one course: loads its live outline and gives it to the pages below. */
export default function CourseLayout(
  props: ParentProps<RouteProps<"/:course">>,
) {
  const course = createMemo(() => getOutline(props.params.course!));
  const progress = accountProgress(() => props.params.course!);
  return (
    <Show when={course()} fallback={<Gone />}>
      {(found) => (
        <PublicReader
          course={found()}
          lesson={async (id) =>
            (await getLesson(found().slug, found().revision, id)) ?? undefined
          }
          base={`/${found().slug}`}
          progress={progress()}
        >
          <Title>{found().title}</Title>
          <Meta name="description" content={found().summary} />
          {props.children}
        </PublicReader>
      )}
    </Show>
  );
}

/**
 * The signed-in learner's progress in a course, or undefined when nobody is signed in. A solve
 * arrives from the terminal, so the page asks again whenever the learner comes back to the tab.
 */
function accountProgress(
  slug: Accessor<string>,
): Accessor<Progress | undefined> {
  const names = createMemo(() => getSolved(slug()));
  const solved = createMemo<ReadonlySet<string>>(() => new Set(names() ?? []));
  const refresh = () => refreshSolved(slug());
  const progress: Progress = { solved, connected: () => true, refresh };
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
