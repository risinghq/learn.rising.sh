import {
  createContext,
  createSignal,
  onSettled,
  useContext,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Course } from "./course";
import { words, type Words } from "./words";

/** What the learner has done, pushed by `rising read`. The public copy has none. */
export type Progress = {
  solved: Accessor<ReadonlySet<string>>;
  connected: Accessor<boolean>;
};

export type Reader = {
  course: Course;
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

type ProviderProps = { course: Course; base: string; children: JSX.Element };

/** The public copy: the course and nothing the learner did. */
export function PublicReader(props: ProviderProps) {
  const value: Reader = {
    get course() {
      return props.course;
    },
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
export function LocalReader(props: ProviderProps) {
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
      return props.course;
    },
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
