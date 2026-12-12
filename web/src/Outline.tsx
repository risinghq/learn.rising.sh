import { For, Show } from "solid-js";
import { exercise, exercises, modules, tally, type Lesson } from "./course";
import { href, useReader } from "./reader";

/** The course's modules and lessons, with the current lesson opened to its steps. */
export function Outline(props: { current?: string; step?: number }) {
  const reader = useReader();
  const words = () => reader.words;
  const all = () =>
    reader.course.lessons.flatMap((item) => exercises(item.steps));
  return (
    <nav class="outline" aria-label={words().contents}>
      <a class="outline-home narrow" href={href(reader.base)}>
        ← {words().courseHome}
      </a>
      <div class="outline-head wide">
        <a class="outline-title" href={href(reader.base)}>
          {reader.course.title}
        </a>
        <Show
          when={reader.progress}
          fallback={
            <p class="outline-sum">
              {words().size(reader.course.lessons.length, all().length)}
            </p>
          }
        >
          {(progress) => {
            const count = () => tally(all(), progress().solved());
            return (
              <div class="outline-sum">
                <span class="progress" aria-hidden="true">
                  <span
                    style={{
                      width: `${count().total ? (100 * count().done) / count().total : 0}%`,
                    }}
                  />
                </span>
                <span>
                  {words().solvedOf(count().done, count().total)}{" "}
                  {words().solvedWord}
                </span>
              </div>
            );
          }}
        </Show>
      </div>
      <For each={modules(reader.course)}>
        {(module, i) => (
          <>
            <Show when={!module.single}>
              <p class="outline-group">{module.title}</p>
            </Show>
            <For each={module.lessons}>
              {(item) => (
                <LessonRow
                  lesson={item.lesson}
                  n={item.n}
                  current={props.current}
                  step={props.step}
                />
              )}
            </For>
            <Show
              when={!module.single && i() < modules(reader.course).length - 1}
            >
              <hr class="outline-sep" />
            </Show>
          </>
        )}
      </For>
    </nav>
  );
}

function LessonRow(props: {
  lesson: Lesson;
  n: number;
  current?: string;
  step?: number;
}) {
  const reader = useReader();
  const open = () => props.lesson.id === props.current;
  const names = () => exercises(props.lesson.steps);
  return (
    <>
      <a
        class="outline-lesson"
        href={href(reader.base, props.lesson.id)}
        aria-current={open() ? "true" : undefined}
      >
        <span class="n">{props.n}</span>
        <span class="title">{props.lesson.title}</span>
        <Show
          when={
            reader.progress && names().length > 0 ? reader.progress : undefined
          }
        >
          {(progress) => {
            const count = () => tally(names(), progress().solved());
            return (
              <span class="prog">
                {count().done}/{count().total}
              </span>
            );
          }}
        </Show>
      </a>
      <Show when={open()}>
        <For each={props.lesson.steps}>
          {(step, i) => (
            <a
              class="outline-step"
              href={href(reader.base, props.lesson.id, i() + 1)}
              aria-current={i() + 1 === props.step ? "step" : undefined}
            >
              <Mark name={exercise(step)?.name} />
              <span>{step.title || exercise(step)?.id}</span>
            </a>
          )}
        </For>
      </Show>
    </>
  );
}

/** A step's marker: reading, exercise, or an exercise solved on this machine. */
function Mark(props: { name?: string }) {
  const reader = useReader();
  const solved = () =>
    props.name !== undefined && !!reader.progress?.solved().has(props.name);
  return (
    <span
      class={[
        "mark",
        solved()
          ? "mark--ok"
          : props.name !== undefined
            ? "mark--ex"
            : "mark--read",
      ]}
      aria-hidden="true"
    />
  );
}
