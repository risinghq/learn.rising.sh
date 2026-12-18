const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const MIN_POWER = 5;
const MAX_POWER = 14;
const Y_MIN = 1.5;
const Y_MAX = 2.3;
const EXACT = 2;
const DRAWS = 24;

const MEANS = { noisy: 1.936, ideal: EXACT };

const x = (power) =>
  LEFT + ((RIGHT - LEFT) * (power - MIN_POWER)) / (MAX_POWER - MIN_POWER);
const y = (value) =>
  BOTTOM - ((BOTTOM - TOP) * (value - Y_MIN)) / (Y_MAX - Y_MIN);
const format = (n) => n.toLocaleString("en-US");

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussians(count, seed) {
  const random = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const u = 1 - random();
    const v = random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  });
}

function axes() {
  const yTicks = [1.6, 1.8, 2, 2.2]
    .map(
      (v) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${LEFT - 8}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(1)}</text>`,
    )
    .join("");
  const xTicks = [5, 7, 9, 11, 13]
    .map(
      (p) =>
        `<line class="axis" x1="${x(p)}" x2="${x(p)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(p)}" y="${BOTTOM + 20}" text-anchor="middle">${format(2 ** p)}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${LEFT}" y="${TOP - 6}">⟨ZZ⟩ + ⟨XX⟩</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">shots per run</text>`;
}

const spread = (power) => 2 / Math.sqrt(2 ** power);

function funnel(mean) {
  const steps = Array.from(
    { length: 61 },
    (_, i) => MIN_POWER + ((MAX_POWER - MIN_POWER) * i) / 60,
  );
  const upper = steps.map((p) => `${x(p)} ${y(mean + spread(p))}`);
  const lower = steps.toReversed().map((p) => `${x(p)} ${y(mean - spread(p))}`);
  return `<path class="area" d="M${upper.join("L")}L${lower.join("L")}Z"/>`;
}

function dots(power, mean, seed) {
  const sigma = 1 / Math.sqrt(2 ** power);
  const jitter = mulberry32(seed + 1000);
  return gaussians(DRAWS, seed)
    .map((z) => {
      const cx = x(power) + (jitter() - 0.5) * 14;
      return `<circle class="dot cool" cx="${cx.toFixed(1)}" cy="${y(mean + z * sigma).toFixed(1)}" r="3"/>`;
    })
    .join("");
}

function verdict(shots, mean) {
  const sigma = 1 / Math.sqrt(shots);
  const gap = EXACT - mean;
  if (gap === 0)
    return `Without noise the runs scatter around 2 itself. Shots are the only error, and four times the shots halve it.`;
  const lesson =
    shots === 4096
      ? ` The lesson's 1.9008 is one of these runs, about 2σ below the centre.`
      : "";
  if (sigma > gap)
    return `The spread is larger than the gap, so a single run cannot tell the noisy chip from a perfect one. More shots still help.${lesson}`;
  return `The spread is smaller than the gap. Every run lands below 2, and more shots only make the wrong answer sharper. Only mitigation moves the centre.${lesson}`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Simulator">
      <button type="button" data-mean="noisy">FakeBelem noise</button>
      <button type="button" data-mean="ideal">no noise</button>
    </div>
    <div class="modes">
      <button type="button" data-resample>new seed</button>
    </div>
    <label>shots <output data-for="shots"></output>
      <input type="range" data-for="shots" min="${MIN_POWER}" max="${MAX_POWER}" value="12" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimator results for the Bell state against the number of shots, with the exact value 2 and the noisy centre">
          <defs><clipPath id="bias-shots-plot"><rect x="${LEFT}" y="${TOP}" width="${RIGHT - LEFT}" height="${BOTTOM - TOP}"/></clipPath></defs>
          <g class="axes">${axes()}</g>
          <g class="data" clip-path="url(#bias-shots-plot)"></g>
        </svg>
        <figcaption>Dashed: the exact value 2. Orange: where the noisy runs centre. Band: two standard deviations, 2/√N. Dots: ${DRAWS} runs at the chosen shots</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="shots"]');
  let mode = "noisy";
  let seed = 7;

  function draw() {
    const power = Number(slider.value);
    const shots = 2 ** power;
    const mean = MEANS[mode];
    const sigma = 1 / Math.sqrt(shots);
    root.querySelector('output[data-for="shots"]').textContent = format(shots);
    root.querySelector(".data").innerHTML =
      funnel(mean) +
      `<line class="exact" x1="${LEFT}" x2="${RIGHT}" y1="${y(EXACT)}" y2="${y(EXACT)}"/>` +
      (mean === EXACT
        ? ""
        : `<line class="warm" x1="${LEFT}" x2="${RIGHT}" y1="${y(mean)}" y2="${y(mean)}"/>`) +
      dots(power, mean, seed);
    root
      .querySelectorAll("[data-mean]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.mean === mode)),
      );
    root.querySelector(".readout").innerHTML =
      `With ${format(shots)} shots one run is known to ±<b class="cool">${sigma.toFixed(3)}</b>. ` +
      (mean === EXACT
        ? ""
        : `The noise pulls the centre to 1.936, a gap of <b class="warm">0.064</b> below 2. `) +
      verdict(shots, mean);
  }

  root.querySelectorAll("[data-mean]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.mean;
      draw();
    }),
  );
  root.querySelector("[data-resample]").addEventListener("click", () => {
    seed++;
    draw();
  });
  slider.addEventListener("input", draw);
  draw();
}
