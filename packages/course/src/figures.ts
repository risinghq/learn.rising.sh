import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { Window, type HTMLElement } from "happy-dom";

type Mount = (root: HTMLElement) => void;

const { document } = new Window();

const TAG = /<[^>]+>/g;
const DECIMAL = /-?\d+\.\d+(?:e[+-]?\d+)?/g;
/** Moves nothing by more than a tenth of a pixel in a figure's viewBox. */
const DIGITS = 4;

/** Rounds the coordinates and leaves the text a reader sees alone. */
function trim(html: string): string {
  return html.replace(TAG, (tag) =>
    tag.replace(DECIMAL, (found) =>
      String(Number(Number(found).toPrecision(DIGITS))),
    ),
  );
}

/** Runs `draw` where a call to `Math.random` throws: a picture that changes from one build
 * to the next would publish a new revision each time. */
function repeatable(draw: () => void): void {
  const { random } = Math;
  Math.random = () => {
    throw new Error("the first picture must not use Math.random");
  };
  try {
    draw();
  } finally {
    Math.random = random;
  }
}

/** The first picture a figure draws, as HTML. */
export function still(folder: string, name: string): string {
  const file = resolve(folder, "figures", `${name}.js`);
  if (!existsSync(file)) throw new Error(`figure ${name} is not in figures/`);
  const { default: mount } = require(file) as { default: Mount };
  const root = document.createElement("div");
  try {
    repeatable(() => mount(root));
  } catch (error) {
    throw new Error(`figure ${name}: ${(error as Error).message}`, {
      cause: error,
    });
  }
  return trim(root.innerHTML);
}
