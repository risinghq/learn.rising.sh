import {
  createContext,
  createMemo,
  createSignal,
  onSettled,
  useContext,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { outline, type Course, type Lesson, type Outline } from "./course";
import { words, type Words } from "./words";

/**
 * What the learner has done: pushed by `rising read` locally, read from the account on the public
 * site once the learner signed in. `refresh` is set when the copy must ask for news itself.
 */
export type Progress = {
  solved: Accessor<ReadonlySet<string>>;
  connected: Accessor<boolean>;
  refresh?: () => void;
};

/** A lesson's full text, or undefined when the course has no such lesson. */
export type LessonLoader = (
  id: string,
) => Lesson | undefined | Promise<Lesson | undefined>;

export type Reader = {
  course: Outline;
  /** Only the lesson and exercise pages read this, so a page carries one lesson's text. */
  lesson: LessonLoader;
  words: Words;
  /** Where the course lives: "" locally, "/<slug>" on the public site. */
  base: string;
  progress?: Progress;
};

export const ReaderContext = createContext<Reader>();

export function useReader(): Reader {
  return useContext(ReaderContext);
}

export function courseHref(base: string): string {
  return `${base}/`;
}

export function lessonHref(base: string, id: string, section?: string): string {
  return `${base}/${id}${section ? `#${section}` : ""}`;
}

export function exerciseHref(
  base: string,
  lesson: string,
  name: string,
): string {
  return `${base}/${lesson}/${name}`;
}

/** The public copy: the outline, lessons fetched one at a time, and the account's progress. */
export function PublicReader(props: {
  course: Outline;
  lesson: LessonLoader;
  base: string;
  progress?: Progress;
  children: JSX.Element;
}) {
  const value: Reader = {
    get progress() {
      return props.progress;
    },
    get course() {
      return props.course;
    },
    lesson: (id) => props.lesson(id),
    get words() {
      return words[props.course.lang];
    },
    get base() {
      return props.base;
    },
  };
  return <ReaderContext value={value}>{props.children}</ReaderContext>;
}

/** The learner's machine: progress streams from `/api/status` as server-sent events. */
export function LocalReader(props: {
  course: Course;
  base: string;
  children: JSX.Element;
}) {
  const shape = createMemo(() => outline(props.course));
  const [solved, setSolved] = createSignal<ReadonlySet<string>>(new Set());
  const [connected, setConnected] = createSignal(true);
  onSettled(() => {
    const source = new EventSource("/api/status");
    source.addEventListener("message", (event) => {
      setSolved(new Set<string>(JSON.parse(event.data).solved));
      setConnected(true);
    });
    source.addEventListener("error", () =>
      setConnected(source.readyState === EventSource.OPEN),
    );
    return () => source.close();
  });
  const value: Reader = {
    get course() {
      return shape();
    },
    lesson: (id) => props.course.lessons.find((item) => item.id === id),
    get words() {
      return words[props.course.lang];
    },
    get base() {
      return props.base;
    },
    progress: { solved, connected },
  };
  return <ReaderContext value={value}>{props.children}</ReaderContext>;
}
