import { createContext, useContext, type Accessor } from "solid-js";
import type { Lesson, Outline } from "./course";

/** What the signed-in learner solved, read from the account. `refresh` asks it again. */
export type Progress = {
  solved: Accessor<ReadonlySet<string>>;
  refresh: () => void;
};

/**
 * The course every page under `/:course` reads. The outline is whole; a lesson's text loads
 * on demand, so a page carries one lesson.
 */
export type CourseView = {
  outline: Outline;
  lesson: (id: string) => Promise<Lesson | undefined>;
  progress?: Progress;
};

export const CourseContext = createContext<CourseView>();

export function useCourse(): CourseView {
  return useContext(CourseContext);
}
