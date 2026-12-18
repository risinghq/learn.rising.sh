const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const CZ_ERROR = 0.0039;

const TROTTER = {
  4: [
    0.981, 0.767, 0.321, 0.168, 0.103, 0.0691, 0.0496, 0.0374, 0.0292, 0.0234,
    0.0192, 0.016, 0.0136, 0.0116, 0.0101, 0.00883, 0.0078, 0.00694, 0.00621,
    0.00559, 0.00506, 0.0046, 0.0042, 0.00386, 0.00355, 0.00328, 0.00303,
    0.00282, 0.00262, 0.00245,
  ],
  6: [
    1, 0.907, 0.427, 0.229, 0.141, 0.0957, 0.069, 0.0521, 0.0407, 0.0327,
    0.0268, 0.0224, 0.019, 0.0163, 0.0141, 0.0124, 0.0109, 0.00973, 0.00871,
    0.00785, 0.00711, 0.00646, 0.0059, 0.00541, 0.00498, 0.0046, 0.00426,
    0.00396, 0.00369, 0.00344,
  ],
  8: [
    1, 0.96, 0.521, 0.287, 0.179, 0.121, 0.0874, 0.066, 0.0515, 0.0414, 0.0339,
    0.0283, 0.024, 0.0206, 0.0179, 0.0157, 0.0138, 0.0123, 0.011, 0.00991,
    0.00897, 0.00816, 0.00745, 0.00683, 0.00629, 0.00581, 0.00538, 0.00499,
    0.00465, 0.00434,
  ],
  10: [
    1, 0.983, 0.6, 0.342, 0.215, 0.147, 0.106, 0.0802, 0.0628, 0.0504, 0.0414,
    0.0345, 0.0293, 0.0251, 0.0218, 0.0191, 0.0169, 0.015, 0.0134, 0.0121,
    0.011, 0.00995, 0.00909, 0.00834, 0.00767, 0.00708, 0.00656, 0.00609,
    0.00567, 0.0053,
  ],
};
const STEPS = 30;

const x = (steps) => LEFT + ((RIGHT - LEFT) * (steps - 1)) / (STEPS - 1);
const y = (error) => BOTTOM - (BOTTOM - TOP) * error;
const czPerStep = (n) => 2 * (n - 1);
const gates = (n, steps) => 1 - (1 - CZ_ERROR) ** (czPerStep(n) * steps);
const total = (n, steps) =>
  1 - (1 - TROTTER[n][steps - 1]) * (1 - gates(n, steps));
const percent = (p) => `${(100 * p).toFixed(0)}%`;

function path(error) {
  const points = [];
  for (let steps = 1; steps <= STEPS; steps++) {
    points.push(
      `${steps === 1 ? "M" : "L"}${x(steps).toFixed(1)} ${y(error(steps)).toFixed(1)}`,
    );
  }
  return points.join("");
}

function axes() {
  const yTicks = [0, 0.25, 0.5, 0.75, 1]
    .map(
      (e) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(e)}" y2="${y(e)}"/><text class="tick" x="${LEFT - 8}" y="${y(e) + 4}" text-anchor="end">${e}</text>`,
    )
    .join("");
  const xTicks = [1, 5, 10, 15, 20, 25, 30]
    .map(
      (r) =>
        `<line class="axis" x1="${x(r)}" x2="${x(r)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(r)}" y="${BOTTOM + 18}" text-anchor="middle">${r}</text>`,
    )
    .join("");
  return (
    `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/>` +
    `<line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>` +
    yTicks +
    xTicks +
    `<text class="tick" x="${LEFT}" y="${TOP - 6}">1 − fidelity</text>` +
    `<text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">Trotter steps</text>`
  );
}

function best(n) {
  let steps = 1;
  for (let r = 2; r <= STEPS; r++) {
    if (total(n, r) < total(n, steps)) steps = r;
  }
  return steps;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Spins in the chain">
      ${Object.keys(TROTTER)
        .map((n) => `<button type="button" data-n="${n}">${n} spins</button>`)
        .join("")}
    </div>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Error of the chain against the number of Trotter steps: the splitting error falls, the gate error grows, and both rise with the length of the chain">
          ${axes()}
          <g class="lines"></g>
        </svg>
        <figcaption>A chain with J = 1, h = 0.5 to time 2, at the median FakeFez CZ error of 0.39%: dashed is the Trotter error, orange the gate error, and the solid line the chance the run ends in the wrong state</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  let n = 4;

  function draw() {
    const steps = best(n);
    root.querySelector(".lines").innerHTML =
      `<path class="exact" d="${path((r) => TROTTER[n][r - 1])}"/>` +
      `<path class="warm" d="${path((r) => gates(n, r))}"/>` +
      `<path class="curve" d="${path((r) => total(n, r))}"/>` +
      `<circle class="dot cool" cx="${x(steps)}" cy="${y(total(n, steps))}" r="5"/>`;
    root
      .querySelectorAll("[data-n]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(Number(b.dataset.n) === n)),
      );
    root.querySelector(".readout").innerHTML =
      `${n} spins cost ${czPerStep(n)} CZ per step. ` +
      `The best is <b class="cool">${steps} steps</b>: ${steps * czPerStep(n)} CZ, ` +
      `and the run still ends in the wrong state <b class="warm">${percent(total(n, steps))}</b> of the time.`;
  }

  root.querySelectorAll("[data-n]").forEach((b) =>
    b.addEventListener("click", () => {
      n = Number(b.dataset.n);
      draw();
    }),
  );
  draw();
}
