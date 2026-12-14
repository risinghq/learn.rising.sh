import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Show, createMemo, type ParentProps } from "solid-js";
import { CourseContext } from "../lib/course-context";
import { getLesson, getOutline } from "../lib/courses";
import { accountProgress } from "../lib/progress";
import { NotFound } from "../components/Missing";

export const route = {
  preload: ({ params }) => void getOutline(params.course!),
} satisfies RouteDefinition;

export default function CourseLayout(
  props: ParentProps<RouteProps<"/:course">>,
) {
  const outline = createMemo(() => getOutline(props.params.course!));
  const progress = accountProgress(() => props.params.course!);
  return (
    <Show when={outline()} fallback={<NotFound />}>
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
          <Title>{`${found().title} · rising.sh / Learn`}</Title>
          <Meta name="description" content={found().summary} />
          {props.children}
        </CourseContext>
      )}
    </Show>
  );
}
