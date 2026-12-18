// Measured with generate_preset_pass_manager(2, FakeFez(), seed_transpiler=1):
// controls, CZ, one-qubit gates, CZ depth. Routing SWAPs are included.
const MEASURED = [
  [1, 1, 5, 1],
  [2, 7, 33, 7],
  [3, 25, 87, 24],
  [4, 49, 204, 45],
  [5, 134, 460, 112],
  [6, 209, 725, 166],
  [7, 307, 1068, 211],
  [8, 442, 1430, 285],
];
const CZ_ERROR = 0.0039;
const COLUMNS = 34;
const CELL = 11.6;
const SIZE = 9;
const W = COLUMNS * CELL;
const H = 14 * CELL;

const name = (k) =>
  k === 1 ? "cx" : k === 2 ? "ccx" : `mcx with ${k} controls`;

function squares(count) {
  return Array.from({ length: count }, (_, i) => {
    const x = (i % COLUMNS) * CELL;
    const y = Math.floor(i / COLUMNS) * CELL;
    return `<rect class="area" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${SIZE}" height="${SIZE}" rx="1.5"/>`;
  }).join("");
}

export default function mount(root) {
  root.innerHTML = `
    <label>Controls <output></output>
      <input type="range" min="1" max="8" step="1" value="2" />
    </label>
    <svg viewBox="-1 -1 ${W + 2} ${H + 2}" role="img" aria-label="One square for each CZ gate the transpiled circuit needs"></svg>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const svg = root.querySelector("svg");

  function draw() {
    const [k, cz, single, depth] = MEASURED[Number(slider.value) - 1];
    const clean = (1 - CZ_ERROR) ** cz;
    root.querySelector("output").textContent = String(k);
    svg.innerHTML = squares(cz);
    root.querySelector(".readout").innerHTML =
      `<code>${name(k)}</code> on ${k + 1} qubits becomes <b class="cool">${cz}</b> CZ, ` +
      `${single} one-qubit gates and a CZ depth of ${depth} on FakeFez. ` +
      `At the median CZ error of 0.39%, ${(clean * 100).toFixed(clean > 0.995 ? 1 : 0)}% of runs ` +
      `get through the CZ gates alone without an error.`;
  }

  slider.addEventListener("input", draw);
  draw();
}
