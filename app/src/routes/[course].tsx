import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Show, createMemo, type ParentProps } from "solid-js";
import { httpStatus } from "@solidjs/web";
import { getLesson, getOutline } from "../lib/courses";
import { PublicReader } from "../reader";
import NotFound from "./[...404]";

export const route = {
  preload: ({ params }) => void getOutline(params.course!),
} satisfies RouteDefinition;

/** Every page of one course: loads its live outline and gives it to the pages below. */
export default function CourseLayout(
  props: ParentProps<RouteProps<"/:course">>,
) {
  const course = createMemo(() => getOutline(props.params.course!));
  return (
    <Show when={course()} fallback={<Gone />}>
      {(found) => (
        <PublicReader
          course={found()}
          lesson={async (id) =>
            (await getLesson(found().slug, found().revision, id)) ?? undefined
          }
          base={`/${found().slug}`}
        >
          <Title>{found().title}</Title>
          <Meta name="description" content={found().summary} />
          {props.children}
        </PublicReader>
      )}
    </Show>
  );
}

function Gone() {
  httpStatus(404);
  return <NotFound />;
}
