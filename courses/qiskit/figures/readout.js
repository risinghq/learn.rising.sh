const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const SHOTS = 4000;
const CX = 200;
const CY = 135;
const R = 100;
const BAR = 64;

const READOUT = {
  ideal: { flip0: 0, flip1: 0, label: "perfect readout" },
  median: { flip0: 0.0039, flip1: 0.0115, label: "median FakeFez qubit" },
  poor: { flip0: 0.0215, flip1: 0.0337, label: "worst tenth of FakeFez" },
};

const y = (fraction) => BOTTOM - (BOTTOM - TOP) * fraction;
const format = (n) => n.toLocaleString("en-US");
const percent = (p) => `${(100 * p).toFixed(2)}%`;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sample(p1, readout, seed) {
  const random = mulberry32(seed);
  let ones = 0;
  for (let shot = 0; shot < SHOTS; shot++) {
    const state = random() < p1 ? 1 : 0;
    const flipped = random() < (state === 1 ? readout.flip1 : readout.flip0);
    ones += flipped ? 1 - state : state;
  }
  return ones;
}

function circle(theta) {
  const tipX = CX + R * Math.sin(theta);
  const tipY = CY - R * Math.cos(theta);
  return (
    `<circle class="axis" cx="${CX}" cy="${CY}" r="${R}"/>` +
    `<line class="axis" x1="${CX}" x2="${CX}" y1="${CY - R - 8}" y2="${CY + R + 8}"/>` +
    `<line class="axis" x1="${CX - R - 8}" x2="${CX + R + 8}" y1="${CY}" y2="${CY}"/>` +
    `<text class="tick" x="${CX}" y="${CY - R - 12}" text-anchor="middle">|0⟩</text>` +
    `<text class="tick" x="${CX}" y="${CY + R + 24}" text-anchor="middle">|1⟩</text>` +
    `<text class="tick" x="${CX + R + 12}" y="${CY + 4}">x</text>` +
    `<line class="exact" x1="${tipX}" x2="${CX}" y1="${tipY}" y2="${tipY}"/>` +
    `<line class="cool" x1="${CX}" x2="${tipX}" y1="${CY}" y2="${tipY}"/>` +
    `<circle class="dot cool" cx="${tipX}" cy="${tipY}" r="4"/>` +
    `<circle class="dot" cx="${CX}" cy="${tipY}" r="3"/>`
  );
}

function bars(ones, p1, readout) {
  const measured = [1 - ones / SHOTS, ones / SHOTS];
  const ideal = [1 - p1, p1];
  const expected = [
    (1 - p1) * (1 - readout.flip0) + p1 * readout.flip1,
    p1 * (1 - readout.flip1) + (1 - p1) * readout.flip0,
  ];
  const slot = (RIGHT - LEFT) / 2;
  const axes =
    `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>` +
    [0, 0.5, 1]
      .map(
        (f) =>
          `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(f)}" y2="${y(f)}"/><text class="tick" x="${LEFT - 8}" y="${y(f) + 4}" text-anchor="end">${f}</text>`,
      )
      .join("") +
    `<text class="tick" x="${LEFT}" y="${TOP - 6}">fraction of ${format(SHOTS)} shots</text>`;
  return (
    axes +
    measured
      .map((fraction, bit) => {
        const x = LEFT + slot * (bit + 0.5);
        return (
          `<rect class="area" x="${x - BAR / 2}" y="${y(fraction)}" width="${BAR}" height="${BOTTOM - y(fraction)}"/>` +
          `<line class="exact" x1="${x - BAR / 2 - 8}" x2="${x + BAR / 2 + 8}" y1="${y(ideal[bit])}" y2="${y(ideal[bit])}"/>` +
          `<line class="warm" x1="${x - BAR / 2 - 8}" x2="${x + BAR / 2 + 8}" y1="${y(expected[bit])}" y2="${y(expected[bit])}"/>` +
          `<text class="tick" x="${x}" y="${BOTTOM + 20}" text-anchor="middle">${bit}</text>`
        );
      })
      .join("")
  );
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Readout">
      <button type="button" data-readout="ideal">perfect</button>
      <button type="button" data-readout="median">median qubit</button>
      <button type="button" data-readout="poor">worst tenth</button>
    </div>
    <div class="modes">
      <button type="button" data-resample>new seed</button>
    </div>
    <label>θ <output data-for="theta"></output>
      <input type="range" data-for="theta" min="0" max="180" value="0" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The state after ry(θ) as an arrow on a circle between |0⟩ and |1⟩">
          <g class="state"></g>
        </svg>
        <figcaption>The state after ry(θ), and its shadow on the Z axis, which sets p(1) = sin²(θ/2)</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Measured fraction of 0 and 1, with the exact probability and the one readout error predicts">
          <g class="bars"></g>
        </svg>
        <figcaption>Bars are the shots, dashed lines the state's probability, and orange lines what readout error shifts it to</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="theta"]');
  let mode = "median";
  let seed = 7;

  function draw() {
    const degrees = Number(slider.value);
    const theta = (degrees * Math.PI) / 180;
    const p1 = Math.sin(theta / 2) ** 2;
    const readout = READOUT[mode];
    const ones = sample(p1, readout, seed);
    root.querySelector('output[data-for="theta"]').textContent = `${degrees}°`;
    root.querySelector(".state").innerHTML = circle(theta);
    root.querySelector(".bars").innerHTML = bars(ones, p1, readout);
    root
      .querySelectorAll("[data-readout]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.readout === mode)),
      );
    const shift = readout.flip0 * (1 - p1) - readout.flip1 * p1;
    const sigma = Math.sqrt((p1 * (1 - p1)) / SHOTS);
    root.querySelector(".readout").innerHTML =
      `p(1) = sin²(θ/2) = <b class="cool">${p1.toFixed(4)}</b>, and ${format(ones)} of ${format(SHOTS)} shots read 1. ` +
      (mode === "ideal"
        ? `With perfect readout only shot noise moves the count, ±${(2 * sigma).toFixed(4)} at two standard deviations.`
        : `The ${readout.label} reads a 0 as 1 ${percent(readout.flip0)} of the time and a 1 as 0 ${percent(readout.flip1)}: the decay toward |0⟩ during readout makes the second likelier. ` +
          `That shifts p(1) by <b class="warm">${shift >= 0 ? "+" : "−"}${Math.abs(shift).toFixed(4)}</b> against shot noise of ±${(2 * sigma).toFixed(4)}` +
          (Math.abs(shift) > 2 * sigma
            ? `, so more shots will not remove it: the error is in every shot.`
            : `, still inside the noise at this angle.`));
  }

  root.querySelectorAll("[data-readout]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.readout;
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
