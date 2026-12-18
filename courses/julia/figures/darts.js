const MAX = 10_000;
const SEEDS = [1, 2, 3];
const SPREAD = 4 * Math.sqrt((Math.PI / 4) * (1 - Math.PI / 4));
const RANGE = 1.1;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function throwDarts(seed) {
  const random = mulberry32(seed);
  const darts = [];
  let inside = 0;
  const estimates = [];
  for (let n = 1; n <= MAX; n++) {
    const x = random();
    const y = random();
    const hit = x * x + y * y < 1;
    if (hit) inside++;
    darts.push({ x, y, hit });
    estimates.push((4 * inside) / n);
  }
  return { darts, estimates };
}

const bar = (n) => SPREAD / Math.sqrt(n);
const clamp = (v) => Math.max(-RANGE, Math.min(RANGE, v));
const exponents = Array.from({ length: 121 }, (_, i) => 1 + (3 * i) / 120);

function bandPath() {
  const upper = exponents.map((e) => `${e},${-2 * bar(10 ** e)}`);
  const lower = exponents.map((e) => `${e},${2 * bar(10 ** e)}`).toReversed();
  return `M${upper.join(" ")} L${lower.join(" ")}Z`;
}

function runningPath(estimates, upTo) {
  const points = exponents
    .filter((e) => e <= upTo + 1e-9)
    .map((e) => `${e},${-clamp(estimates[Math.round(10 ** e) - 1] - Math.PI)}`);
  return `M${points.join(" ")}`;
}

function dots(darts, n) {
  const radius = Math.min(0.012, Math.sqrt(0.2 / (Math.PI * n)));
  return darts
    .slice(0, n)
    .map(
      ({ x, y, hit }) =>
        `<circle class="dot ${hit ? "cool" : "warm"}" cx="${x}" cy="${1 - y}" r="${radius}"/>`,
    )
    .join("");
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Seed">
      ${SEEDS.map((seed) => `<button type="button" data-seed="${seed}">seed ${seed}</button>`).join("")}
    </div>
    <label>n = <output></output>
      <input type="range" min="1" max="4" step="0.125" value="2"></label>
    <div class="plots">
      <figure>
        <svg viewBox="-0.02 -0.02 1.04 1.04" role="img" aria-label="Random points in the unit square">
          <path class="axis" d="M0 0H1V1H0Z"/>
          <path class="exact" d="M0 0A1 1 0 0 1 1 1"/>
          <g></g>
        </svg>
        <figcaption>Points under the arc count as hits</figcaption>
      </figure>
      <figure>
        <svg viewBox="1 ${-RANGE} 3 ${2 * RANGE}" preserveAspectRatio="none" role="img"
          aria-label="The estimate minus π as n grows, inside a band of two error bars">
          <path class="area"/>
          <path class="exact" d="M1 0H4"/>
          <path class="curve"/>
          <path class="warm"/>
        </svg>
        <figcaption>Estimate − π against n from 10 to 10,000 on a log scale, with ±2 error bars shaded</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button");
  const runs = new Map();
  let seed = SEEDS[0];
  root.querySelector(".area").setAttribute("d", bandPath());

  function draw() {
    if (!runs.has(seed)) runs.set(seed, throwDarts(seed));
    const { darts, estimates } = runs.get(seed);
    const exponent = Number(slider.value);
    const n = Math.round(10 ** exponent);
    const estimate = estimates[n - 1];
    const error = estimate - Math.PI;
    root.querySelector("g").innerHTML = dots(darts, n);
    root
      .querySelector(".curve")
      .setAttribute("d", runningPath(estimates, exponent));
    root
      .querySelector("path.warm")
      .setAttribute("d", `M${exponent} ${-RANGE}V${RANGE}`);
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.seed) === seed),
      ),
    );
    root.querySelector("output").textContent = n.toLocaleString("en-US");
    root.querySelector(".readout").innerHTML =
      `Estimate <b class="cool">${estimate.toFixed(4)} ± ${bar(n).toFixed(4)}</b>. ` +
      `It misses π by ${Math.abs(error).toFixed(4)}, ` +
      `${(Math.abs(error) / bar(n)).toFixed(1)} error bars.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      seed = Number(button.dataset.seed);
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
