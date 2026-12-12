import { For, Show, createMemo } from "solid-js";
import { useParams } from "@solidjs/router";
import {
  exercise,
  lesson,
  lessonNumber,
  neighbours,
  reading,
  type Place,
  type Step,
} from "./course";
import { Exercise, Hints } from "./Exercise";
import { Page } from "./Page";
import { Html } from "./Reading";
import { href, useReader } from "./reader";

/** One step of a lesson, reading or exercise, with the way back and forward. */
export function StepPage() {
  const reader = useReader();
  const params = useParams<{ lesson: string; n: string }>();
  const place = createMemo((): Place | undefined => {
    const found = lesson(reader.course, params.lesson);
    const n = Number(params.n);
    return found && found.steps[n - 1] ? { lesson: found, n } : undefined;
  });
  return (
    <Show when={place()} fallback={<Missing />}>
      {(here) => {
        const step = () => here().lesson.steps[here().n - 1]!;
        return (
          <Page current={here().lesson.id} step={here().n}>
            <StepBar place={here()} />
            <Show
              when={exercise(step())}
              fallback={
                <article class="step-read">
                  <h1>{stepTitle(step())}</h1>
                  <Html html={reading(step()) ?? ""} />
                </article>
              }
            >
              {(found) => (
                <div class="step-ex">
                  <div class="step-ex-body">
                    <h1>{stepTitle(step())}</h1>
                    <Html html={found().task} />
                  </div>
                  <Exercise exercise={found()} />
                  <Show when={found().hints.length > 0}>
                    <Hints exercise={found()} />
                  </Show>
                </div>
              )}
            </Show>
            <Pager place={here()} wide={exercise(step()) !== undefined} />
          </Page>
        );
      }}
    </Show>
  );
}

/** Where the step sits: lesson crumb, one tick per step, and the count. */
function StepBar(props: { place: Place }) {
  const reader = useReader();
  const words = () => reader.words;
  const total = () => props.place.lesson.steps.length;
  const solved = (i: number) => {
    const name = exercise(props.place.lesson.steps[i]!)?.name;
    return name !== undefined && !!reader.progress?.solved().has(name);
  };
  return (
    <div class="step-bar">
      <p class="step-crumb">
        <span class="step-crumb-n">
          {words().lesson(lessonNumber(reader.course, props.place.lesson.id))}{" "}
          ·{" "}
        </span>
        <span class="step-crumb-title">{props.place.lesson.title}</span>
      </p>
      <span class="strip step-strip" aria-hidden="true">
        <For each={props.place.lesson.steps}>
          {(_, i) => (
            <i
              class={{ ok: solved(i()), seen: i() + 1 < props.place.n }}
              aria-current={i() + 1 === props.place.n ? "step" : undefined}
            />
          )}
        </For>
      </span>
      <span class="step-count">
        <span class="wide">{words().stepOf(props.place.n, total())}</span>
        <span class="narrow">
          {props.place.n} / {total()}
        </span>
      </span>
    </div>
  );
}

function Pager(props: { place: Place; wide: boolean }) {
  const reader = useReader();
  const words = () => reader.words;
  const around = createMemo(() => neighbours(reader.course, props.place));
  return (
    <nav class={{ pager: true, "pager--wide": props.wide }}>
      <Show when={around().back}>
        {(back) => (
          <a
            class="btn pager-back"
            rel="prev"
            href={href(reader.base, back().lesson.id, back().n)}
            aria-label={`${words().previous}: ${title(back())}`}
          >
            ←<span class="wide"> {title(back())}</span>
          </a>
        )}
      </Show>
      <Show
        when={around().next}
        fallback={
          <a class="btn btn-primary pager-next" href={href(reader.base)}>
            {words().nextTo(words().courseHome)} →
          </a>
        }
      >
        {(next) => (
          <a
            class="btn btn-primary pager-next"
            rel="next"
            href={href(reader.base, next().lesson.id, next().n)}
          >
            {words().nextTo(title(next()))} →
          </a>
        )}
      </Show>
    </nav>
  );
}

/** An exercise step may have no title of its own; its exercise id names it then. */
function stepTitle(step: Step): string {
  return step.title || exercise(step)?.id || "";
}

function title(place: Place): string {
  return stepTitle(place.lesson.steps[place.n - 1]!);
}

export function Missing() {
  const reader = useReader();
  return (
    <Page>
      <article class="missing">
        <p>{reader.words.missing}</p>
        <a href={href(reader.base)}>{reader.words.toCourse}</a>
      </article>
    </Page>
  );
}
