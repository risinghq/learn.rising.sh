import { createContext, useContext, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Lesson, Outline } from "./course";
import { words, type Words } from "./words";

/** What the signed-in learner solved, read from the account. `refresh` asks it again. */
export type Progress = {
  solved: Accessor<ReadonlySet<string>>;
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
  /** Where the course lives: "/<slug>". */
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
