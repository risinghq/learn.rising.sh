import type { Language as Name } from "@learn/course/types";
import type { Course } from "../course";
import type { Result } from "../result";
import { python } from "./python";
import { shell } from "./shell";

export type Program = { command: string; env: Record<string, string> };

export type Language = {
  /** Returns what the exercise's setup printed. */
  create: (course: Course, name: string, target: string) => Promise<string>;
  grade: (course: Course, name: string, target: string) => Promise<Result>;
  /** The program `rising run` starts; null when the course has none. */
  program: ((course: Course) => Promise<Program>) | null;
};

const languages: Record<Name, Language> = { python, shell };

export function languageOf(course: Course): Language {
  return languages[course.language];
}
