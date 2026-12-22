import { createContext, useContext } from "solid-js";
import type { Lesson, Outline } from "./course";
import type { Progress } from "./progress";

/** A lesson's text loads on demand, so a page carries one lesson. */
export type CourseView = {
  outline: Outline;
  lesson: (id: string) => Lesson | undefined | Promise<Lesson | undefined>;
  /** Back restores the scroll position once, so a lesson already shown has to return at once. */
  keep: (course: Outline, lesson: Lesson) => void;
  progress?: Progress;
};

export const CourseContext = createContext<CourseView>();

export function useCourse(): CourseView {
  return useContext(CourseContext);
}
