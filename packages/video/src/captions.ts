import { LEAD, type Storyboard } from "./storyboard.ts";

export interface Word {
  show: string;
  start: number;
  end: number;
}

/** One line of the player, or two short ones on a phone held upright. */
const LONGEST_CAPTION = 50;
const SHORTEST_CLAUSE = 24;

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = (seconds % 60).toFixed(3).padStart(6, "0");
  return `${String(minutes).padStart(2, "0")}:${rest}`;
}

const text = (words: Word[]) => words.map((word) => word.show).join(" ");

/** A phrase ends with a sentence, or with a clause once it is long enough. */
function phrases(words: Word[]) {
  const found: Word[][] = [];
  let current: Word[] = [];

  for (const word of words) {
    current.push(word);
    const line = text(current);
    const ends =
      /[.?]$/.test(line) ||
      (line.endsWith(",") && line.length >= SHORTEST_CLAUSE);

    if (ends) {
      found.push(current);
      current = [];
    }
  }

  return current.length > 0 ? [...found, current] : found;
}

/** Cuts a long phrase into lines of about one length, so no word is left alone. */
function lines(phrase: Word[]): Word[][] {
  const { length } = text(phrase);
  if (length <= LONGEST_CAPTION || phrase.length === 1) return [phrase];

  const wanted = length / Math.ceil(length / LONGEST_CAPTION);
  const size = (count: number) => text(phrase.slice(0, count)).length;
  let count = 1;
  while (
    size(count + 1) <= LONGEST_CAPTION &&
    Math.abs(size(count + 1) - wanted) <= Math.abs(size(count) - wanted)
  ) {
    count += 1;
  }

  return [phrase.slice(0, count), ...lines(phrase.slice(count))];
}

/** The spoken words as WebVTT. */
export function captions(words: Word[]) {
  const all = phrases(words).flatMap(lines);

  const cues = all.map((line, index) => {
    const starts = line[0].start + LEAD;
    const next = all[index + 1]?.[0].start ?? Infinity;
    const ends = Math.min(line[line.length - 1].end + LEAD + 0.3, next + LEAD);
    return `${clock(starts)} --> ${clock(ends)}\n${text(line)}\n`;
  });

  return ["WEBVTT\n", ...cues].join("\n");
}

const stamp = (seconds: number) => `00:${clock(seconds)}`.replace(".", ",");

/** The label and title of each moment as SRT, for the numbered review copy. */
export function labels(board: Storyboard) {
  return board.moments
    .map((moment, index) => {
      const starts = index === 0 ? 0 : moment.starts;
      const ends = board.moments[index + 1]?.starts ?? board.seconds;
      return `${index + 1}\n${stamp(starts)} --> ${stamp(ends)}\n${moment.label}  ${moment.title}\n`;
    })
    .join("\n");
}

/** The second of each scene change, one per line. */
export function cuts(board: Storyboard) {
  return board.scenes
    .slice(1)
    .map((scene) => `${scene.starts}\n`)
    .join("");
}
