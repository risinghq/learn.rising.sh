const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const MAX_ERROR = 0.4;
const CZ_PER_STEP = 2;

const TROTTER = [
  0.363, 0.0552, 0.022, 0.0119, 0.00752, 0.00518, 0.00379, 0.0029, 0.00229,
  0.00185, 0.00153, 0.00129, 0.00109, 0.000944, 0.000823, 0.000723, 0.000641,
  0.000571, 0.000513, 0.000463, 0.00042, 0.000383, 0.00035, 0.000322, 0.000297,
  0.000274, 0.000254, 0.000237, 0.000221, 0.000206,
];
const STEPS = TROTTER.length;

const CZ = {
  best: { error: 0.0028, label: "best tenth of FakeFez pairs" },
  median: { error: 0.0039, label: "median FakeFez pair" },
  pair: { error: 0.0102, label: "pair q0–q1 of FakeFez" },
  worst: { error: 0.0143, label: "worst tenth of FakeFez pairs" },
};

const x = (steps) => LEFT + ((RIGHT - LEFT) * (steps - 1)) / (STEPS - 1);
const y = (error) => BOTTOM - ((BOTTOM - TOP) * error) / MAX_ERROR;
const hardware = (steps, error) => 1 - (1 - error) ** (CZ_PER_STEP * steps);
const percent = (p) => `${(100 * p).toFixed(1)}%`;

function path(error) {
  const points = [];
  for (let steps = 1; steps <= STEPS; steps++) {
    const value = error(steps);
    if (value <= MAX_ERROR || steps === 1) {
      points.push([x(steps), y(Math.min(value, MAX_ERROR))]);
      continue;
    }
    const previous = error(steps - 1);
    const t = (MAX_ERROR - previous) / (value - previous);
    points.push([x(steps - 1 + t), y(MAX_ERROR)]);
    break;
  }
  return points
    .map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`)
    .join("");
}

function axes() {
  const yTicks = [0, 0.1, 0.2, 0.3, 0.4]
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

function best(error) {
  let steps = 1;
  for (let r = 2; r <= STEPS; r++) {
    const total = TROTTER[r - 1] + hardware(r, error);
    if (total < TROTTER[steps - 1] + hardware(steps, error)) steps = r;
  }
  return steps;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="CZ error">
      ${Object.entries(CZ)
        .map(
          ([key, cz]) =>
            `<button type="button" data-cz="${key}">${percent(cz.error)}</button>`,
        )
        .join("")}
    </div>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Error against the number of Trotter steps: the splitting error falls, the gate error grows, and their sum has a minimum">
          ${axes()}
          <g class="lines"></g>
        </svg>
        <figcaption>Two spins with J = h = 1 to time 1, at the CZ error picked above: dashed is the Trotter error, orange the gate error, and the solid line their sum</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  let mode = "pair";

  function draw() {
    const cz = CZ[mode];
    const steps = best(cz.error);
    const gates = hardware(steps, cz.error);
    const trotter = TROTTER[steps - 1];
    root.querySelector(".lines").innerHTML =
      `<path class="exact" d="${path((r) => TROTTER[r - 1])}"/>` +
      `<path class="warm" d="${path((r) => hardware(r, cz.error))}"/>` +
      `<path class="curve" d="${path((r) => TROTTER[r - 1] + hardware(r, cz.error))}"/>` +
      `<circle class="dot cool" cx="${x(steps)}" cy="${y(trotter + gates)}" r="5"/>`;
    root
      .querySelectorAll("[data-cz]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.cz === mode)),
      );
    root.querySelector(".readout").innerHTML =
      `On the ${cz.label}, each step costs ${CZ_PER_STEP} CZ at ${percent(cz.error)}. ` +
      `The best is <b class="cool">${steps} steps</b>: ${steps * CZ_PER_STEP} CZ, ` +
      `Trotter error ${trotter.toFixed(4)} and gate error <b class="warm">${gates.toFixed(4)}</b>, ` +
      `so the state is ${percent(1 - trotter - gates)} right at best. More steps than that make the answer worse.`;
  }

  root.querySelectorAll("[data-cz]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.cz;
      draw();
    }),
  );
  draw();
}
