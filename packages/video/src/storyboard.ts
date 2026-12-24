/** Silence before the voice starts, in seconds. */
export const LEAD = 0.5;

interface Moment {
  /** When it starts, in seconds of the voice. */
  at: number;
  title: string;
}

interface Scene<Label extends string> {
  /**
   * Keyed by label: "2a" is the first moment of number 2. A scene holds two
   * numbers when one drawing goes on from the first to the second.
   */
  moments: { [label in Label]?: Moment };
  /** When it starts to leave, in seconds of the voice. The last scene stays. */
  ends?: number;
}

interface Board<Label extends string> {
  /** Length of the video. */
  seconds: number;
  scenes: Scene<Label>[];
}

export interface Storyboard<Label extends string = string> {
  seconds: number;
  /** Seconds of the video at which each scene starts and starts to leave. */
  scenes: { starts: number; ends?: number }[];
  moments: { label: string; title: string; starts: number }[];
  /** The second of the video that lies `after` seconds into a moment. */
  at: (label: Label, after?: number) => number;
}

const numberOf = (label: string) => Number.parseInt(label, 10);

/** The numbers count up from 1, and each scene starts a new one. */
function checkLabels(scenes: Scene<string>[]) {
  let number = 0;

  for (const scene of scenes) {
    const labels = Object.keys(scene.moments);
    if (labels.length === 0) {
      throw new Error(`the scene after number ${number} has no moment`);
    }

    labels.forEach((label, index) => {
      const next = numberOf(label) === number + 1;
      const same = index > 0 && numberOf(label) === number;
      if (!next && !same) throw new Error(`moment ${label} is out of order`);
      number = numberOf(label);
    });
  }
}

export function defineStoryboard<const Label extends string>(
  board: Board<Label>,
): Storyboard<Label> {
  checkLabels(board.scenes);

  const moments = board.scenes.flatMap((scene) =>
    Object.entries<Moment | undefined>(scene.moments).flatMap(
      ([label, moment]) =>
        moment
          ? [{ label, title: moment.title, starts: moment.at + LEAD }]
          : [],
    ),
  );
  const starts = new Map(
    moments.map((moment) => [moment.label, moment.starts]),
  );

  const late = moments.find(
    (moment, index) => index > 0 && moment.starts <= moments[index - 1].starts,
  );
  if (late) throw new Error(`moment ${late.label} starts before the one above`);

  return {
    seconds: board.seconds,
    moments,
    scenes: board.scenes.map((scene) => ({
      starts: starts.get(Object.keys(scene.moments)[0]) ?? 0,
      ends: scene.ends === undefined ? undefined : scene.ends + LEAD,
    })),
    at(label, after = 0) {
      const start = starts.get(label);
      if (start === undefined) throw new Error(`no moment ${label}`);
      return start + after;
    },
  };
}
