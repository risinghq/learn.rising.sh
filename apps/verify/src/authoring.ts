import { copyFileSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { LANGUAGES, type Language } from "@learn/course/languages";
import { PLAYGROUNDS } from "@learn/course/playground";
import { spawn, type Environment } from "./rising";

const RENDER = readFileSync(
  new URL("render-react.js", import.meta.url),
  "utf8",
);

/** Printed after each lesson block, so one run yields each block's output. */
export const MARK = "\u001eend of block\u001e";

/** What the verifier does with a language that a learner never needs. */
export type Authoring = {
  /** Puts a solution or a mutant from `.meta` into a pulled exercise. */
  apply: (
    file: string,
    name: string,
    target: string,
    env: Environment,
  ) => Promise<void>;
  /** The `rising run` arguments that ready the toolchain once, before the
   * parallel runs; null when there is nothing to ready. */
  warmup: string[] | null;
  /** Null when lessons hold no code the verifier runs. */
  lessons: { fence: string; args: (blocks: string[]) => string[] } | null;
};

function copyTo(source: (exercise: string) => string): Authoring["apply"] {
  return (file, name, target) => {
    copyFileSync(file, join(target, source(name)));
    return Promise.resolve();
  };
}

async function runScript(
  file: string,
  _name: string,
  target: string,
  env: Environment,
): Promise<void> {
  const done = await spawn(["bash", file], { cwd: target, env });
  if (done.code !== 0)
    throw new Error(`${basename(file)} failed: ${done.stderr.trim()}`);
}

const authoring: Record<Language, Authoring> = {
  python: {
    apply: copyTo(LANGUAGES.python.source),
    warmup: ["-c", ""],
    lessons: {
      fence: "python",
      args: (blocks) => [
        "-c",
        blocks
          .map(
            (code) => `${code}\nprint(${JSON.stringify(MARK)}, flush=True)\n`,
          )
          .join(""),
      ],
    },
  },
  shell: { apply: runScript, warmup: null, lessons: null },
  julia: {
    apply: copyTo(LANGUAGES.julia.source),
    warmup: ["-e", ""],
    lessons: {
      fence: "julia",
      args: (blocks) => [
        "-e",
        blocks
          .map(
            (code) =>
              `${code}\nprintln(${JSON.stringify(MARK)}); flush(stdout)\n`,
          )
          .join(""),
      ],
    },
  },
  react: {
    apply: copyTo(LANGUAGES.react.source),
    warmup: ["-e", ""],
    lessons: {
      fence: PLAYGROUNDS.react[0].fence,
      args: (blocks) => [
        "-e",
        `const BLOCKS = ${JSON.stringify(blocks)};\nconst MARK = ${JSON.stringify(MARK)};\n${RENDER}`,
      ],
    },
  },
  design: {
    apply: copyTo(LANGUAGES.design.source),
    warmup: null,
    lessons: null,
  },
};

export function authoringOf(language: Language): Authoring {
  return authoring[language];
}
