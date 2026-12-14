/** What every part of the platform knows of a course language. The CLI, the verifier,
 * the compiler, mise and CI read it here; behaviour stays with each of them. */
type Descriptor = {
  /** The name the site shows on a course card. */
  label: string;
  /** The suffix of `.meta/solution` and of each file in `.meta/mutants`. */
  extension: string;
  /** The file a learner edits, where a solution or mutant goes; null when the
   * exercise's own script applies it. */
  source: ((exercise: string) => string) | null;
  /** Folders a run writes inside a course, which no course input may use as a name. */
  generated: string[];
  /** Tools mise pins and CI installs for the course. */
  pinned: string[];
  /** System programs a grade runs that mise does not pin. */
  system: string[];
  /** Set on every grade, and while the verifier runs lesson code. */
  grading: Record<string, string>;
  /** Set while verifying, so a verdict does not depend on how many exercises grade at
   * once. A course adds its own in `[verify.environment]`. */
  isolation: Record<string, string>;
  /** Caches CI keeps between runs of a course. */
  caches: string[];
};

const python = {
  label: "Python",
  extension: ".py",
  source: (exercise) => `${exercise.replaceAll("-", "_")}.py`,
  generated: ["__pycache__", ".pytest_cache", ".venv"],
  pinned: ["python", "uv"],
  system: [],
  grading: { PYTHONDONTWRITEBYTECODE: "1", MPLBACKEND: "Agg" },
  isolation: {
    OMP_NUM_THREADS: "1",
    OPENBLAS_NUM_THREADS: "1",
    MKL_NUM_THREADS: "1",
  },
  caches: ["~/.cache/uv", "~/.cache/rising/runtimes"],
} satisfies Descriptor;

const shell = {
  label: "Shell",
  extension: ".sh",
  source: null,
  generated: [],
  pinned: [],
  system: ["bash"],
  grading: {},
  isolation: {},
  caches: [],
} satisfies Descriptor;

const julia = {
  label: "Julia",
  extension: ".jl",
  source: (exercise) => `${exercise.replaceAll("-", "_")}.jl`,
  generated: [],
  pinned: ["julia"],
  system: [],
  grading: {},
  isolation: { JULIA_NUM_THREADS: "1", OPENBLAS_NUM_THREADS: "1" },
  caches: ["~/.julia", "~/.cache/rising/runtimes"],
} satisfies Descriptor;

export const LANGUAGES = { python, shell, julia } satisfies Record<
  string,
  Descriptor
>;

export type Language = keyof typeof LANGUAGES;

export const NAMES = Object.keys(LANGUAGES) as Language[];

export const GENERATED: string[] = Object.values(LANGUAGES).flatMap(
  (language) => language.generated,
);
