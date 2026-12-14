import { existsSync, statSync } from "node:fs";
import { Fail } from "./fail";

/** The folder rising runs in. It is checked before `process.cwd()`, which aborts the
 * compiled binary instead of throwing when the folder was deleted. A deleted folder
 * still stats, with no links. */
export function workingFolder(): string {
  if (statSync(".").nlink > 0) return process.cwd();
  const path = process.env.PWD;
  if (path && existsSync(path))
    throw new Fail(
      `The folder you are in was deleted and created again, as \`rising reset\` does. Go into it again:\n  cd ${path}`,
    );
  throw new Fail(
    "The folder you are in was deleted. Go into another folder and run rising again.",
  );
}
