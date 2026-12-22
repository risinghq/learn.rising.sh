import { home } from "@learn/course/home";
import { Loading, Show, createMemo, onSettled } from "solid-js";
import { useNavigate, type RouteProps } from "@solidjs/router";
import { isServer } from "@solidjs/web";
import {
  courseHref,
  exerciseHref,
  findExercise,
  lesson,
  type Exercise,
  type LessonRef,
  type TaskRef,
} from "../../../lib/course";
import { useCourse } from "../../../lib/course-context";
import { ExerciseBody } from "../../../components/Exercise";
import { Missing, MissingText } from "../../../components/Missing";
import { PageHead } from "../../../components/PageHead";
import { Article } from "../../../components/Reading";
import { Shell } from "../../../components/Shell";
import { Ticks } from "../../../components/Ticks";
import styles from "./[exercise].module.css";

export default function ExerciseRoute(
  props: RouteProps<"/:course/:lesson/:exercise">,
) {
  const course = useCourse();
  const found = createMemo(() => {
    const item = lesson(course.outline, props.params.lesson!);
    const task = item?.tasks.find(
      (entry) => entry.name === props.params.exercise,
    );
    return item && task ? { lesson: item, task } : undefined;
  });
  return (
    <Show
      when={found()}
      fallback={
        <Elsewhere
          lesson={props.params.lesson!}
          exercise={props.params.exercise!}
        />
      }
    >
      {(here) => (
        <>
          <PageHead
            trail={[
              here().task.title,
              here().lesson.title,
              course.outline.title,
            ]}
            path={exerciseHref(
              course.outline.slug,
              here().lesson.id,
              here().task.name,
            )}
          />
          <Shell here={{ lesson: here().lesson, exercise: here().task.name }}>
            <Loading on={`${here().lesson.id}/${here().task.name}`}>
              <ExerciseText lesson={here().lesson} task={here().task} />
            </Loading>
          </Shell>
        </>
      )}
    </Show>
  );
}

/** The old address of an exercise that moved to another lesson. */
function Elsewhere(props: { lesson: string; exercise: string }) {
  const course = useCourse();
  const moved = createMemo(() => {
    const id = home(course.outline, props);
    return id === props.lesson
      ? undefined
      : exerciseHref(course.outline.slug, id, props.exercise);
  });
  return (
    <Show when={moved()} fallback={<Missing />}>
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

function ExerciseText(props: { lesson: LessonRef; task: TaskRef }) {
  const course = useCourse();
  const text = createMemo(async () => {
    const name = props.task.name;
    const item = await course.lesson(props.lesson.id);
    return item && findExercise(item, name)?.exercise;
  });
  const back = () => ({
    href: courseHref(course.outline.slug),
    label: `Back to ${course.outline.title}`,
  });
  return (
    <Show when={text()} fallback={<MissingText back={back()} />}>
      {(ex) => <ExerciseView task={props.task} exercise={ex()} />}
    </Show>
  );
}

function ExerciseView(props: { task: TaskRef; exercise: Exercise }) {
  const course = useCourse();
  return (
    <Article>
      <h1>
        <Ticks text={props.task.title} />
      </h1>
      <p class={styles.id}>
        <code>{`${course.outline.slug}/${props.exercise.name}`}</code>
      </p>
      <ExerciseBody exercise={props.exercise} />
    </Article>
  );
}
