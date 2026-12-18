const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 380;
const TOP = 28;
const BOTTOM = 232;
const SIGMA = 0.05;
const SHOTS = 400;
const BIN = 0.025;
const SPAN = 1.25;
const Y_MAX = 0.5;

const PRESETS = {
  middle: { value: 0, label: "⟨Z⟩ = 0" },
  near: { value: 0.9, label: "⟨Z⟩ = 0.9" },
  eigen: { value: 1, label: "⟨Z⟩ = 1, eigenstate" },
};

const x = (v) => LEFT + ((RIGHT - LEFT) * (v + SPAN)) / (2 * SPAN);
const y = (p) => BOTTOM - ((BOTTOM - TOP) * Math.min(p, Y_MAX)) / Y_MAX;
const centres = Array.from(
  { length: Math.round((2 * SPAN) / BIN) + 1 },
  (_, i) => -SPAN + i * BIN,
);

const logFactorial = [0];
for (let k = 1; k <= SHOTS; k++)
  logFactorial.push(logFactorial[k - 1] + Math.log(k));

function erf(t) {
  const s = Math.sign(t);
  const a = Math.abs(t);
  const u = 1 / (1 + 0.3275911 * a);
  const poly =
    u *
    (0.254829592 +
      u *
        (-0.284496736 +
          u * (1.421413741 + u * (-1.453152027 + u * 1.061405429))));
  return s * (1 - poly * Math.exp(-a * a));
}

const cdf = (v, mean) => 0.5 * (1 + erf((v - mean) / (SIGMA * Math.SQRT2)));

function gaussianBins(mean) {
  return centres.map((c) => cdf(c + BIN / 2, mean) - cdf(c - BIN / 2, mean));
}

function shotBins(value) {
  const p = (1 + value) / 2;
  const bins = centres.map(() => 0);
  for (let k = 0; k <= SHOTS; k++) {
    let mass;
    if (p <= 0) mass = k === 0 ? 1 : 0;
    else if (p >= 1) mass = k === SHOTS ? 1 : 0;
    else
      mass = Math.exp(
        logFactorial[SHOTS] -
          logFactorial[k] -
          logFactorial[SHOTS - k] +
          k * Math.log(p) +
          (SHOTS - k) * Math.log(1 - p),
      );
    if (mass < 1e-9) continue;
    bins[Math.round(((2 * k) / SHOTS - 1 + SPAN) / BIN)] += mass;
  }
  return bins;
}

function axes() {
  const yTicks = [0, 0.25, 0.5]
    .map(
      (p) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(p)}" y2="${y(p)}"/><text class="tick" x="${LEFT - 8}" y="${y(p) + 4}" text-anchor="end">${p}</text>`,
    )
    .join("");
  const xTicks = [-1, -0.5, 0, 0.5, 1]
    .map(
      (v) =>
        `<line class="axis" x1="${x(v)}" x2="${x(v)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(v)}" y="${BOTTOM + 20}" text-anchor="middle">${v}</text>`,
    )
    .join("");
  const limits = [-1, 1]
    .map(
      (v) =>
        `<line class="exact" x1="${x(v)}" x2="${x(v)}" y1="${TOP}" y2="${BOTTOM}"/>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}${limits}<text class="tick" x="${LEFT}" y="${TOP - 10}">share of runs</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 38}" text-anchor="end">reported ⟨Z⟩</text>`;
}

function bars(bins) {
  return bins
    .map((p, i) => {
      if (p < 0.002) return "";
      const left = x(centres[i] - BIN / 2) + 0.5;
      const width = x(centres[i] + BIN / 2) - x(centres[i] - BIN / 2) - 1;
      const top = y(p);
      const label =
        p > Y_MAX
          ? `<text class="tick" x="${x(centres[i]) - 6}" y="${top + 14}" text-anchor="end">${Math.round(p * 100)}%</text>`
          : "";
      return `<rect class="area" x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${width.toFixed(1)}" height="${(BOTTOM - top).toFixed(1)}"/>${label}`;
    })
    .join("");
}

function steps(bins) {
  const points = bins.flatMap((p, i) => [
    `${x(centres[i] - BIN / 2).toFixed(1)} ${y(p).toFixed(1)}`,
    `${x(centres[i] + BIN / 2).toFixed(1)} ${y(p).toFixed(1)}`,
  ]);
  return `<path class="curve warm" d="M${points.join("L")}"/>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Expectation value">
      ${Object.entries(PRESETS)
        .map(
          ([key, preset]) =>
            `<button type="button" data-preset="${key}">${preset.label}</button>`,
        )
        .join("")}
    </div>
    <label>⟨Z⟩ <output data-for="value"></output>
      <input type="range" data-for="value" min="-1" max="1" step="0.01" value="0" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Distribution of reported values: ${SHOTS} real shots as bars, precision=${SIGMA} as a line, with the physical limits ±1 dashed">
          <g class="axes">${axes()}</g>
          <g class="data"></g>
        </svg>
        <figcaption>Bars: ${SHOTS} shots of ±1. Line: <code>precision=${SIGMA}</code>, the same spread at ${SHOTS} shots when ⟨Z⟩ = 0. Dashed: ±1, the largest value a measurement can give</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="value"]');

  function draw() {
    const v = Number(slider.value);
    const shots = shotBins(v);
    const shotSpread = Math.sqrt(Math.max(0, 1 - v * v)) / Math.sqrt(SHOTS);
    const outside = 1 - (cdf(1, v) - cdf(-1, v));
    root.querySelector('output[data-for="value"]').textContent = v.toFixed(2);
    root.querySelector(".data").innerHTML =
      bars(shots) + steps(gaussianBins(v));
    root
      .querySelectorAll("[data-preset]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(Math.abs(PRESETS[b.dataset.preset].value - v) < 0.005),
        ),
      );
    root.querySelector(".readout").innerHTML =
      `Shots spread ±<b class="cool">${shotSpread.toFixed(3)}</b>; <code>precision</code> spreads ±<b class="warm">${SIGMA}</b> at every ⟨Z⟩. ` +
      (outside > 0.001
        ? `${Math.round(outside * 100)}% of the noisy runs report a value beyond ±1, which no measurement gives.`
        : `Here the two agree: both stay well inside ±1.`) +
      (shotSpread === 0
        ? ` Every shot reads +1, so real shots report exactly 1.`
        : "");
  }

  root.querySelectorAll("[data-preset]").forEach((b) =>
    b.addEventListener("click", () => {
      slider.value = String(PRESETS[b.dataset.preset].value);
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
