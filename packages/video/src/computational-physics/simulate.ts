/** The simulations that the scenes play back. */
import type { Point } from "../kit/Plot.tsx";

/** One more loop of the program: the new position and speed. */
type Step = (x: number, v: number, dt: number) => [x: number, v: number];

export const euler: Step = (x, v, dt) => [x + dt * v, v - dt * x];

export const leapfrog: Step = (x, v, dt) => {
  const half = v - (dt / 2) * x;
  const next = x + dt * half;
  return [next, half - (dt / 2) * next];
};

/** The mass's position over time, let go at 1. */
export function swing(step: Step, dt: number, steps: number): Point[] {
  const track: Point[] = [[0, 1]];
  let [x, v] = [1, 0];

  for (let i = 1; i <= steps; i += 1) {
    [x, v] = step(x, v, dt);
    track.push([i * dt, x]);
  }

  return track;
}

/** A body on an ellipse around the Sun at the origin, evenly in time. */
export function orbit(
  shape: { size: number; eccentricity: number },
  from: number,
  to: number,
  count: number,
): Point[] {
  const { size, eccentricity } = shape;
  const height = size * Math.sqrt(1 - eccentricity ** 2);

  return Array.from({ length: count + 1 }, (_, i) => {
    const mean = 2 * Math.PI * (from + ((to - from) * i) / count);
    // Kepler's equation, solved by halving.
    let low = mean - 1;
    let high = mean + 1;
    for (let round = 0; round < 50; round += 1) {
      const middle = (low + high) / 2;
      if (middle - eccentricity * Math.sin(middle) < mean) low = middle;
      else high = middle;
    }
    return [size * (Math.cos(low) - eccentricity), height * Math.sin(low)];
  });
}

const PERIOD = 6.325_913_98;

/** Three equal stars that chase each other along one figure eight, for one period. */
export function figureEight(count: number): Point[][] {
  const every = 20;
  const dt = PERIOD / (count * every);
  const places = [
    [-0.970_004_36, 0.243_087_53],
    [0.970_004_36, -0.243_087_53],
    [0, 0],
  ];
  const speeds = [
    [0.466_203_685, 0.432_365_73],
    [0.466_203_685, 0.432_365_73],
    [-0.932_407_37, -0.864_731_46],
  ];

  const kick = (time: number) => {
    places.forEach(([x, y], i) => {
      places.forEach(([ox, oy], j) => {
        if (i === j) return;
        const pull = time / Math.hypot(ox - x, oy - y) ** 3;
        speeds[i][0] += pull * (ox - x);
        speeds[i][1] += pull * (oy - y);
      });
    });
  };

  const tracks = places.map(([x, y]): Point[] => [[x, y]]);
  for (let step = 1; step <= count * every; step += 1) {
    kick(dt / 2);
    places.forEach((place, i) => {
      place[0] += dt * speeds[i][0];
      place[1] += dt * speeds[i][1];
    });
    kick(dt / 2);
    if (step % every === 0) {
      places.forEach(([x, y], i) => tracks[i].push([x, y]));
    }
  }

  return tracks;
}
