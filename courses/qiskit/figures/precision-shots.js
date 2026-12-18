const W = 400;
const H = 280;
const LEFT = 60;
const RIGHT = 372;
const TOP = 24;
const BOTTOM = 236;
const PRECISION = 0.015625;
const SHOTS = Math.ceil(1 / PRECISION ** 2);
const Y_MAX = 0.018;
const BAR = 64;

const PRESETS = {
  zi: { value: 0.014, label: "ZI, noisy Bell" },
  zz: { value: 0.973, label: "ZZ, noisy Bell" },
};

const x = (z) => LEFT + ((RIGHT - LEFT) * (z + 1)) / 2;
const y = (std) => BOTTOM - ((BOTTOM - TOP) * std) / Y_MAX;
const py = (p) => BOTTOM - ((BOTTOM - TOP) * p) / 1.15;
const std = (z) => Math.sqrt(1 - z * z) / Math.sqrt(SHOTS);
const format = (n) => n.toLocaleString("en-US");

function stdAxes() {
  const yTicks = [0, 0.005, 0.01, 0.015]
    .map(
      (v) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${LEFT - 8}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(3)}</text>`,
    )
    .join("");
  const xTicks = [-1, -0.5, 0, 0.5, 1]
    .map(
      (z) =>
        `<line class="axis" x1="${x(z)}" x2="${x(z)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(z)}" y="${BOTTOM + 20}" text-anchor="middle">${z}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${LEFT}" y="${TOP - 8}">std after ${format(SHOTS)} shots</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 38}" text-anchor="end">⟨P⟩</text>`;
}

function stdCurve() {
  const points = Array.from({ length: 121 }, (_, i) => -1 + i / 60).map(
    (z) => `${x(z).toFixed(1)} ${y(std(z)).toFixed(1)}`,
  );
  return `<path class="curve" d="M${points.join("L")}"/><line class="exact" x1="${LEFT}" x2="${RIGHT}" y1="${y(PRECISION)}" y2="${y(PRECISION)}"/>`;
}

function bars(z) {
  const plus = (1 + z) / 2;
  const centres = [W / 2 - 70, W / 2 + 70];
  const ticks = [0, 0.5, 1]
    .map(
      (p) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${py(p)}" y2="${py(p)}"/><text class="tick" x="${LEFT - 8}" y="${py(p) + 4}" text-anchor="end">${p}</text>`,
    )
    .join("");
  const columns = [plus, 1 - plus]
    .map(
      (p, i) =>
        `<rect class="area" x="${centres[i] - BAR / 2}" y="${py(p).toFixed(1)}" width="${BAR}" height="${(BOTTOM - py(p)).toFixed(1)}"/><text class="tick" x="${centres[i]}" y="${BOTTOM + 20}" text-anchor="middle">${i === 0 ? "+1" : "−1"}</text><text class="tick" x="${centres[i]}" y="${(py(p) - 8).toFixed(1)}" text-anchor="middle">${format(Math.round(p * SHOTS))}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${ticks}${columns}<text class="tick" x="${LEFT}" y="${TOP - 8}">share of shots</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 38}" text-anchor="end">eigenvalue measured</text>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Observable">
      ${Object.entries(PRESETS)
        .map(
          ([key, preset]) =>
            `<button type="button" data-preset="${key}">${preset.label}</button>`,
        )
        .join("")}
    </div>
    <label>⟨P⟩ <output data-for="value"></output>
      <input type="range" data-for="value" min="-1" max="1" step="0.001" value="0.014" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="How the ${format(SHOTS)} shots split between the eigenvalues +1 and −1">
          <g class="bars"></g>
        </svg>
        <figcaption>What Sampler sees: each shot gives +1 or −1</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Standard deviation of the estimate against the expectation value, with the target precision as a dashed line">
          <g class="axes">${stdAxes()}${stdCurve()}</g>
          <g class="data"></g>
        </svg>
        <figcaption>What Estimator reports. Dashed: the target precision 0.015625, which sets the ${format(SHOTS)} shots</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="value"]');

  function draw() {
    const z = Number(slider.value);
    const sigma = std(z);
    const needed = Math.max(1, Math.ceil((1 - z * z) / PRECISION ** 2));
    root.querySelector('output[data-for="value"]').textContent = z.toFixed(3);
    root.querySelector(".bars").innerHTML = bars(z);
    root.querySelector(".data").innerHTML =
      `<line class="cool" x1="${x(z)}" x2="${x(z)}" y1="${BOTTOM}" y2="${y(sigma)}"/><circle class="dot cool" cx="${x(z)}" cy="${y(sigma)}" r="5"/>`;
    root
      .querySelectorAll("[data-preset]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(Math.abs(PRESETS[b.dataset.preset].value - z) < 0.0005),
        ),
      );
    root.querySelector(".readout").innerHTML =
      `The estimator spends <b class="warm">${format(SHOTS)}</b> shots because the target is 0.015625 and it cannot know ⟨P⟩ before it runs. ` +
      `At ⟨P⟩ = ${z.toFixed(3)} the estimate comes out to ±<b class="cool">${sigma.toFixed(4)}</b>. ` +
      (needed < SHOTS / 2
        ? `${format(needed)} shots would have met the target: most shots agree, so they carry little new information.`
        : `Close to the worst case: the shots split nearly evenly, so each one is a fair coin and all ${format(SHOTS)} are needed.`);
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
