const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const MAX_FRACTION = 0.75;
const OUTCOMES = ["00", "01", "10", "11"];
const SLOT = (RIGHT - LEFT) / OUTCOMES.length;
const BAR = 44;

const PROBABILITIES = {
  bell: { z: [0.5, 0, 0, 0.5], x: [0.5, 0, 0, 0.5] },
  coins: { z: [0.5, 0, 0, 0.5], x: [0.25, 0.25, 0.25, 0.25] },
};

const y = (fraction) =>
  BOTTOM - ((BOTTOM - TOP) * Math.min(fraction, MAX_FRACTION)) / MAX_FRACTION;
const centre = (index) => LEFT + SLOT * (index + 0.5);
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

function sample(probabilities, shots, seed) {
  const random = mulberry32(seed);
  const counts = [0, 0, 0, 0];
  for (let shot = 0; shot < shots; shot++) {
    let u = random();
    let outcome = 0;
    while (u >= probabilities[outcome] && outcome < 3) {
      u -= probabilities[outcome];
      outcome++;
    }
    counts[outcome]++;
  }
  return counts;
}

function axes() {
  const yTicks = [0, 0.25, 0.5, 0.75]
    .map(
      (f) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(f)}" y2="${y(f)}"/><text class="tick" x="${LEFT - 8}" y="${y(f) + 4}" text-anchor="end">${f}</text>`,
    )
    .join("");
  const labels = OUTCOMES.map(
    (outcome, i) =>
      `<text class="tick" x="${centre(i)}" y="${BOTTOM + 20}" text-anchor="middle">${outcome}</text>`,
  ).join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${labels}<text class="tick" x="${LEFT}" y="${TOP - 6}">fraction of shots</text>`;
}

function bars(counts, probabilities, shots) {
  return counts
    .map((count, i) => {
      const p = probabilities[i];
      const x = centre(i);
      const bar = `<rect class="area" x="${x - BAR / 2}" y="${y(count / shots)}" width="${BAR}" height="${BOTTOM - y(count / shots)}"/>`;
      if (p === 0) return bar;
      const spread = 2 * Math.sqrt((p * (1 - p)) / shots);
      const top = y(p + spread);
      const bottom = y(p - spread);
      return (
        bar +
        `<line class="exact" x1="${x - BAR / 2 - 6}" x2="${x + BAR / 2 + 6}" y1="${y(p)}" y2="${y(p)}"/>` +
        `<path class="warm" d="M${x - 8} ${top}H${x + 8}M${x} ${top}V${bottom}M${x - 8} ${bottom}H${x + 8}"/>`
      );
    })
    .join("");
}

function verdict(state, basis, counts) {
  if (basis === "z")
    return "In the Z basis both pairs give the same counts, and no number of shots tells them apart.";
  if (state === "bell")
    return `Still only 00 and 11. The entangled pair agrees in the X basis too, which two rigged coins cannot do.`;
  return `All four strings appear, ${format(counts[1])} of them 01 and ${format(counts[2])} of them 10. Each coin was fixed before the H, and the H turns each one into a fair coin on its own.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Pair">
      <button type="button" data-state="bell">Bell state</button>
      <button type="button" data-state="coins">rigged coins</button>
    </div>
    <div class="modes" role="group" aria-label="Measurement basis">
      <button type="button" data-basis="z">measure Z</button>
      <button type="button" data-basis="x">H, then measure Z</button>
    </div>
    <div class="modes">
      <button type="button" data-resample>new seed</button>
    </div>
    <label>shots <output data-for="shots"></output>
      <input type="range" data-for="shots" min="4" max="18" value="10" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fraction of shots for each two-bit string, with the expected fraction and two standard deviations">
          <g class="axes">${axes()}</g>
          <g class="bars"></g>
        </svg>
        <figcaption>Bars are the sampled fractions, dashed lines the exact probability, and orange whiskers two standard deviations, √(p(1−p)/N) each</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="shots"]');
  let state = "bell";
  let basis = "z";
  let seed = 7;

  function draw() {
    const shots = 2 ** Number(slider.value);
    const probabilities = PROBABILITIES[state][basis];
    const counts = sample(probabilities, shots, seed);
    root.querySelector('output[data-for="shots"]').textContent = format(shots);
    root.querySelector(".bars").innerHTML = bars(counts, probabilities, shots);
    root
      .querySelectorAll("[data-state]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.state === state)),
      );
    root
      .querySelectorAll("[data-basis]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.basis === basis)),
      );
    const p = probabilities[0];
    const sigma = Math.sqrt(shots * p * (1 - p));
    const expected = shots * p;
    const off = (counts[0] - expected) / sigma;
    root.querySelector(".readout").innerHTML =
      `Of ${format(shots)} shots, <b class="cool">${format(counts[0])}</b> gave 00 against ${format(expected)} expected. ` +
      `One standard deviation is √(Np(1−p)) = ${sigma.toFixed(1)} counts, so this is <b class="warm">${Math.abs(off).toFixed(1)}σ</b> ${off < 0 ? "below" : "above"}${Math.abs(off) < 2 ? ": noise, not a lean" : ", which about one run in twenty reaches by chance"}. ` +
      `${verdict(state, basis, counts)} ` +
      `The fraction is known to ±${(sigma / shots).toFixed(4)}; ten times sharper costs a hundred times the shots.`;
  }

  root.querySelectorAll("[data-state]").forEach((b) =>
    b.addEventListener("click", () => {
      state = b.dataset.state;
      draw();
    }),
  );
  root.querySelectorAll("[data-basis]").forEach((b) =>
    b.addEventListener("click", () => {
      basis = b.dataset.basis;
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
