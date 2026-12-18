// Measured: CZ count of an 8-qubit QFTGate transpiled for FakeFez with
// generate_preset_pass_manager(level, FakeFez(), seed_transpiler=s), s = 0..39.
const CZ_BY_LEVEL = [
  [
    182, 188, 182, 182, 188, 173, 176, 182, 176, 176, 179, 185, 176, 182, 185,
    182, 176, 179, 182, 176, 185, 173, 185, 179, 182, 176, 179, 182, 185, 176,
    176, 176, 179, 182, 182, 170, 185, 185, 176, 182,
  ],
  [
    140, 143, 149, 152, 146, 146, 140, 149, 149, 152, 143, 149, 143, 149, 137,
    140, 149, 149, 155, 149, 146, 140, 140, 158, 140, 140, 155, 137, 155, 161,
    146, 155, 143, 146, 140, 146, 146, 152, 149, 140,
  ],
  [
    89, 103, 100, 94, 91, 94, 101, 87, 96, 87, 85, 85, 92, 96, 87, 100, 101,
    104, 92, 92, 99, 97, 92, 96, 100, 105, 87, 106, 96, 100, 92, 104, 87, 85,
    96, 92, 94, 98, 98, 101,
  ],
  [
    89, 89, 100, 94, 91, 91, 108, 87, 96, 87, 96, 85, 92, 92, 95, 96, 96, 92,
    105, 92, 87, 110, 92, 96, 96, 102, 87, 105, 95, 97, 92, 99, 108, 102, 89,
    96, 94, 91, 105, 101,
  ],
];
const SEEDS = CZ_BY_LEVEL[0].length;
const LO = 80;
const HI = 195;
const LEFT = 64;
const RIGHT = 412;
const ROW = 72;
const R = 2.6;
const STEP = 5.6;
const H = CZ_BY_LEVEL.length * ROW + 34;

const x = (cz) => LEFT + ((cz - LO) / (HI - LO)) * (RIGHT - LEFT);
const best = (counts, k) => Math.min(...counts.slice(0, k));

function row(counts, level, k) {
  const base = (level + 1) * ROW - 10;
  const lowest = best(counts, k);
  const height = new Map();
  const dots = counts.map((cz, seed) => {
    const n = height.get(cz) ?? 0;
    height.set(cz, n + 1);
    const cy = base - R - n * STEP;
    const kind =
      seed >= k
        ? 'class="axis" fill="none"'
        : cz === lowest
          ? 'class="dot warm"'
          : 'class="dot cool"';
    return `<circle ${kind} cx="${x(cz).toFixed(1)}" cy="${cy.toFixed(1)}" r="${R}"/>`;
  });
  return (
    `<text class="tick" x="0" y="${base - 4}">level ${level}</text>` +
    `<line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${base}" y2="${base}"/>` +
    dots.join("")
  );
}

function axis() {
  const y = CZ_BY_LEVEL.length * ROW;
  const ticks = [];
  for (let cz = 80; cz <= 180; cz += 20) {
    ticks.push(
      `<text class="tick" x="${x(cz)}" y="${y + 20}" text-anchor="middle">${cz}</text>`,
    );
  }
  return (
    ticks.join("") +
    `<text class="tick" x="${RIGHT}" y="${y + 20}" text-anchor="end">CZ</text>`
  );
}

export default function mount(root) {
  root.innerHTML = `
    <label>Seeds tried <output></output>
      <input type="range" min="1" max="${SEEDS}" step="1" value="1" />
    </label>
    <svg viewBox="0 0 ${RIGHT + 4} ${H}" role="img" aria-label="CZ count for forty transpiler seeds at each optimization level"></svg>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const svg = root.querySelector("svg");

  function draw() {
    const k = Number(slider.value);
    root.querySelector("output").textContent = String(k);
    svg.innerHTML =
      CZ_BY_LEVEL.map((counts, level) => row(counts, level, k)).join("") +
      axis();
    const bests = CZ_BY_LEVEL.map((counts) => best(counts, k));
    root.querySelector(".readout").innerHTML =
      `Best of ${k} seed${k === 1 ? "" : "s"}: ` +
      bests
        .map(
          (cz, level) =>
            `level ${level} <b class="${level < 2 ? "" : "cool"}">${cz}</b>`,
        )
        .join(", ") +
      ` CZ.` +
      (bests[3] > bests[2]
        ? ` Level 3 is <b class="warm">worse</b> than level 2 here.`
        : "");
  }

  slider.addEventListener("input", draw);
  draw();
}
