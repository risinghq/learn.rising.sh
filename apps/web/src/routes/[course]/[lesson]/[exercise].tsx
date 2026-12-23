import { home } from "@learn/course/home";
import { Show, createMemo, onSettled } from "solid-js";
import { useNavigate, type RouteProps } from "@solidjs/router";
import { isServer } from "@solidjs/web";
import { exerciseHref, lesson } from "../../../lib/course";
import { useCourse } from "../../../lib/course-context";
import { Missing } from "../../../components/Missing";

/** Exercises had pages of their own until 2026-12-23. Their addresses open the lesson that holds them. */
export default function ExerciseRoute(
  props: RouteProps<"/:course/:lesson/:exercise">,
) {
  const course = useCourse();
  const held = createMemo(() => {
    const name = props.params.exercise!;
    const id = home(course.outline, {
      lesson: props.params.lesson!,
      exercise: name,
    });
    return lesson(course.outline, id)?.tasks.some((task) => task.name === name)
      ? exerciseHref(course.outline.slug, id, name)
      : undefined;
  });
  return (
    <Show when={held()} fallback={<Missing />}>
      {(to) => <Redirect to={to()} />}
    </Show>
  );
}

function Redirect(props: { to: string }) {
  const navigate = useNavigate();
  const go = () => navigate(props.to, { replace: true });
  if (isServer) go();
  else onSettled(go);
  return null;
}
