/** The pendulum that `pendulum.jl` simulates, with the same steps. */
const DT = 0.01;
const STEPS = 1000;
const EVERY = 10;

/** The angle from the start to the end, one value for every tenth step. */
export function swing(start: number) {
  const angles = [start];
  let x = start;
  let v = 0;

  for (let step = 1; step <= STEPS; step++) {
    v -= DT * Math.sin(x);
    x += DT * v;
    if (step % EVERY === 0) angles.push(x);
  }

  return angles;
}
