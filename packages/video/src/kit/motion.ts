/**
 * The movements of the course videos. Each one is a Solid ref: an element says
 * how it moves, as in `<Card ref={[rises(1), fadesOut(4)]}>`. Times are seconds
 * of the video. An element that arrives is hidden until then.
 */
import gsap from "gsap";

type Pose = gsap.TweenVars;
export type Motion = (element: Element) => void;
/** What a component takes as its `ref`, so that a scene can move it. */
export type Motions = Motion | Motion[];

const steps: ((timeline: gsap.core.Timeline) => void)[] = [];
const posed = new WeakSet<Element>();

/** Put every movement of the mounted elements on one timeline. */
export function choreograph(seconds: number) {
  const timeline = gsap.timeline({ paused: true });

  for (const step of steps) step(timeline);
  timeline.set({}, {}, seconds);

  return timeline;
}

function change(start: number, to: Pose): Motion {
  return (element) => steps.push((timeline) => timeline.to(element, to, start));
}

function arrive(start: number, from: Pose, to: Pose): Motion {
  return (element) =>
    steps.push((timeline) => {
      // GSAP shows the first pose at once. Only an element's first movement may do that.
      const immediateRender = !posed.has(element);
      posed.add(element);
      timeline.fromTo(element, from, { ...to, immediateRender }, start);
    });
}

/** Rise a little and settle. */
export const rises = (start: number, by = 18) =>
  arrive(
    start,
    { autoAlpha: 0, y: by },
    { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" },
  );

export const fadesIn = (start: number, duration = 0.2) =>
  arrive(
    start,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration, ease: "power1.out" },
  );

/** The even fade between two scenes. */
export const crossfades = (start: number) =>
  arrive(
    start,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.45, ease: "none" },
  );

/** Be there from one frame to the next, as terminal output is. */
export const appears = (start: number): Motion => {
  const show = change(start, { autoAlpha: 1, duration: 0 });
  return (element) => {
    steps.push(() => gsap.set(element, { autoAlpha: 0 }));
    show(element);
  };
};

/** Glide up to full size, for one large picture. */
export const settles = (start: number) =>
  arrive(
    start,
    { y: 36, scale: 0.96 },
    { y: 0, scale: 1, duration: 1.4, ease: "power2.out" },
  );

/** Slide in from a place nearby, as a copy leaves its original. */
export const slides = (start: number, from: Pose, duration = 0.6) =>
  arrive(start, from, { x: 0, y: 0, duration, ease: "power2.inOut" });

/** Pop out of its own centre, as a commit lands on a line. */
export const pops = (start: number) =>
  arrive(
    start,
    { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" },
    { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(1.6)" },
  );

/**
 * How the pen speeds up and brakes, and the share of the time it needs for a
 * share of the line. "first" and "last" draw one line in two colours.
 */
const PENS = {
  whole: {
    ease: "power1.inOut",
    time: (share: number) =>
      share < 0.5 ? Math.sqrt(share / 2) : 1 - Math.sqrt((1 - share) / 2),
  },
  first: { ease: "power1.in", time: (share: number) => Math.sqrt(share) },
  last: {
    ease: "power1.out",
    time: (share: number) => 1 - Math.sqrt(1 - share),
  },
};

/** Draw a line of the graph, and tell when the pen reaches a share of it. */
export function stroke(
  start: number,
  duration: number,
  pen: keyof typeof PENS = "whole",
) {
  const { ease, time } = PENS[pen];

  return {
    draws: arrive(
      start,
      { strokeDashoffset: 1000 },
      { strokeDashoffset: 0, duration, ease },
    ),
    reaches: (share: number) => start + duration * time(share),
  };
}

/** Travel or change while on screen. */
export const moves = (start: number, to: Pose, duration = 0.5) =>
  change(start, { ...to, duration, ease: "power2.inOut" });

/** Travel along a slight curve, as a hand does. */
export const travels = (
  start: number,
  to: { x: number; y: number },
  duration: number,
): Motion => {
  const across = change(start, { x: to.x, duration, ease: "power2.inOut" });
  const along = change(start, { y: to.y, duration, ease: "sine.out" });
  return (element) => {
    across(element);
    along(element);
  };
};

/** Pass through a list of poses, evenly in time, as a calculated motion does. */
export const follows = (
  start: number,
  duration: number,
  poses: Record<string, number>[],
) =>
  change(start, {
    keyframes: poses.map((pose) => ({ ...pose, ease: "none" })),
    duration,
    ease: "none",
  });

/** Take an SVG element through a list of shapes, evenly in time. */
export const morphs = (
  start: number,
  duration: number,
  shapes: Record<string, string | number>[],
): Motion => {
  const step = duration / shapes.length;
  const changes = shapes.map((attr, index) =>
    change(start + index * step, { attr, duration: step, ease: "none" }),
  );
  return (element) => {
    for (const reshape of changes) reshape(element);
  };
};

export const fadesOut = (start: number, duration = 0.3) =>
  change(start, { autoAlpha: 0, duration, ease: "none" });

/** Be gone from one frame to the next. */
export const vanishes = (start: number) =>
  change(start, { autoAlpha: 0, duration: 0 });

/** Be back from one frame to the next, after `vanishes`. */
export const returns = (start: number) =>
  change(start, { autoAlpha: 1, duration: 0 });

/** Take up space only from then on, as a typed letter does. */
export const inserts = (start: number): Motion => {
  const show = change(start, { display: "inline", duration: 0 });
  return (element) => {
    steps.push(() => gsap.set(element, { display: "none" }));
    show(element);
  };
};

/** Give the space back, as a deleted letter does. */
export const removes = (start: number) =>
  change(start, { display: "none", duration: 0 });

/** Take `--swept` from 0 to 1 at the speed of a hand that selects text. */
export const sweeps = (start: number, duration: number) =>
  change(start, { "--swept": 1, duration, ease: "power2.inOut" });

/** Lose the colour, as a program that was stopped. */
export const greys = (start: number) =>
  change(start, { filter: "grayscale(1)", opacity: 0.55, duration: 0.25 });

export const colours = (start: number) =>
  change(start, { filter: "grayscale(0)", opacity: 1, duration: 0.25 });

/** Go down under the pointer and come back. */
export const presses = (start: number): Motion[] => [
  moves(start - 0.08, { scale: 0.92 }, 0.08),
  moves(start + 0.04, { scale: 1 }, 0.16),
];

/** Grow and shrink once, to draw the eye. */
export const pulses = (start: number) =>
  arrive(
    start,
    { scale: 1, transformOrigin: "50% 50%" },
    { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" },
  );

/** Take `--lit` from 0 to 1. The component's styles say what being lit looks like. */
export const lights = (start: number, duration = 0) =>
  change(start, { "--lit": 1, duration });

export const unlights = (start: number, duration = 0) =>
  change(start, { "--lit": 0, duration });

/** Be lit for a moment. */
export const glows = (start: number) =>
  change(start, {
    "--lit": 1,
    duration: 0.25,
    yoyo: true,
    repeat: 1,
    repeatDelay: 0.7,
  });
