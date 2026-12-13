import type { Language as Name } from "@learn/course/types";
import type { Course } from "../course";
import type { Result } from "../result";
import { python } from "./python";
import { shell } from "./shell";

export type Verdict = { label: string; good: boolean; detail: string };

/** Each block's output, up to the block that failed when `failed` is set. */
export type Printed = { outputs: string[]; failed: boolean; stderr: string };

export type Language = {
  /** The suffix of `.meta/solution` and of each file in `.meta/mutants`. */
  extension: string;
  /** The versions of the system programs a grade depends on beyond what mise.toml pins. */
  tools: () => Promise<string>;
  /** Readies the toolchain once, before the verifier grades in parallel. */
  prepare: (course: Course) => Promise<void>;
  /** Returns what the exercise's setup printed. */
  create: (course: Course, name: string, target: string) => Promise<string>;
  /** Puts a solution or a mutant from `.meta` into a pulled exercise. */
  apply: (
    course: Course,
    name: string,
    file: string,
    target: string,
  ) => Promise<void>;
  grade: (course: Course, name: string, target: string) => Promise<Result>;
  /** Null when lessons hold no code the verifier runs. */
  lessons: {
    fence: string;
    run: (course: Course, blocks: string[], cwd: string) => Promise<Printed>;
  } | null;
  /** Checks the verifier runs on each exercise beyond starter, solution and mutants. */
  checks: ((course: Course, name: string) => Promise<Verdict>)[];
  /** The verifier grades with these variables set, so a verdict does not depend on the
   * machine's configuration or on how many exercises grade at once. */
  isolation: Record<string, string>;
  /** The program `rising run` starts; null when the course has none. */
  interpreter: ((course: Course) => Promise<string>) | null;
};

const languages: Record<Name, Language> = { python, shell };

export function languageOf(course: Course): Language {
  return languages[course.language];
}
