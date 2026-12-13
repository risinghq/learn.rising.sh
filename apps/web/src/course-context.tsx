import { createContext, useContext } from "solid-js";
import type { Lesson, Outline } from "./course";
import type { Progress } from "./lib/progress";

/** A lesson's text loads on demand, so a page carries one lesson. */
export type CourseView = {
  outline: Outline;
  lesson: (id: string) => Promise<Lesson | undefined>;
  progress?: Progress;
};

export const CourseContext = createContext<CourseView>();

export function useCourse(): CourseView {
  return useContext(CourseContext);
}
