import { LEAD, type Storyboard } from "./storyboard.ts";

export interface Word {
  show: string;
  start: number;
  end: number;
}

const LONGEST_CAPTION = 62;
const SHORTEST_CLAUSE = 24;

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = (seconds % 60).toFixed(3).padStart(6, "0");
  return `${String(minutes).padStart(2, "0")}:${rest}`;
}

const text = (words: Word[]) => words.map((word) => word.show).join(" ");

/** A caption ends with a sentence, with a clause once it is long enough, or before it gets too long. */
function split(words: Word[]) {
  const lines: Word[][] = [];
  let current: Word[] = [];

  for (const word of words) {
    if (
      current.length > 0 &&
      text(current).length + word.show.length > LONGEST_CAPTION
    ) {
      lines.push(current);
      current = [];
    }

    current.push(word);
    const line = text(current);
    if (
      /[.?]$/.test(line) ||
      (line.endsWith(",") && line.length >= SHORTEST_CLAUSE)
    ) {
      lines.push(current);
      current = [];
    }
  }

  return current.length > 0 ? [...lines, current] : lines;
}

/** The spoken words as WebVTT. */
export function captions(words: Word[]) {
  const lines = split(words);

  const cues = lines.map((line, index) => {
    const starts = line[0].start + LEAD;
    const next = lines[index + 1]?.[0].start ?? Infinity;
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
