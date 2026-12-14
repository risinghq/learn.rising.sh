import type { Language as Name } from "@learn/course/languages";
import type { Course } from "../course";
import type { Result } from "../result";
import { design } from "./design";
import { julia } from "./julia";
import { python } from "./python";
import { react } from "./react";
import { shell } from "./shell";

/** `flags` go before the learner's arguments. */
type Program = {
  command: string;
  flags?: string[];
  env: Record<string, string>;
};

export type Language = {
  /** Returns what the exercise's setup printed. */
  create: (course: Course, name: string, target: string) => Promise<string>;
  grade: (course: Course, name: string, target: string) => Promise<Result>;
  /** The program `rising run` starts; null when the course has none. */
  program: ((course: Course) => Promise<Program>) | null;
};

const languages: Record<Name, Language> = {
  python,
  shell,
  julia,
  react,
  design,
};

export function languageOf(course: Course): Language {
  return languages[course.language];
}
