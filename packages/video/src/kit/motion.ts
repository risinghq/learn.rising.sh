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

/** Draw a line of the graph from where it starts. */
export const draws = (start: number, duration = 0.6) =>
  arrive(
    start,
    { strokeDashoffset: 1000 },
    { strokeDashoffset: 0, duration, ease: "power1.inOut" },
  );

/** Travel or change while on screen. */
export const moves = (start: number, to: Pose, duration = 0.5) =>
  change(start, { ...to, duration, ease: "power2.inOut" });

export const fadesOut = (start: number, duration = 0.3) =>
  change(start, { autoAlpha: 0, duration, ease: "none" });

/** Grow and shrink once, to draw the eye. */
export const pulses = (start: number) =>
  arrive(
    start,
    { scale: 1 },
    { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" },
  );

/** Take `--lit` from 0 to 1. The component's styles say what being lit looks like. */
export const lights = (start: number, duration = 0) =>
  change(start, { "--lit": 1, duration });

/** Be lit for a moment. */
export const glows = (start: number) =>
  change(start, {
    "--lit": 1,
    duration: 0.25,
    yoyo: true,
    repeat: 1,
    repeatDelay: 0.7,
  });
