const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const MIN_N = 3;
const MAX_N = 16;
const CZ_ERROR = 0.0039;

const FEZ = {
  chain: {
    cz: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    ns: [
      240, 348, 456, 564, 672, 780, 888, 996, 1104, 1212, 1340, 1448, 1556,
      1644,
    ],
  },
  tree: {
    cz: [2, 3, 4, 8, 9, 10, 14, 16, 20, 23, 30, 26, 35, 31],
    ns: [
      216, 240, 300, 624, 648, 648, 708, 888, 1140, 1356, 1404, 1208, 1440,
      1380,
    ],
  },
};
const MAX_CZ = 36;

function layers(shape, n) {
  if (shape === "chain")
    return Array.from({ length: n - 1 }, (_, i) => [[i, i + 1]]);
  const result = [];
  for (let span = 1; span < n; span *= 2) {
    const layer = [];
    for (let control = 0; control < span && control + span < n; control++)
      layer.push([control, control + span]);
    result.push(layer);
  }
  return result;
}

function circuit(shape, n) {
  const cx = layers(shape, n);
  const columns = cx.length + 1;
  const step = (RIGHT - LEFT) / columns;
  const gap = (BOTTOM - TOP) / (n - 1);
  const wireY = (q) => TOP + q * gap;
  const colX = (c) => LEFT + step * (c + 0.5);
  const radius = Math.min(6, gap / 2 - 1);
  const wires = Array.from(
    { length: n },
    (_, q) =>
      `<line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${wireY(q)}" y2="${wireY(q)}"/><text class="tick" x="${LEFT - 8}" y="${wireY(q) + 4}" text-anchor="end">${q}</text>`,
  ).join("");
  const hadamard = `<rect class="cool" x="${colX(0) - 8}" y="${wireY(0) - 8}" width="16" height="16"/><text class="tick" x="${colX(0)}" y="${wireY(0) + 4}" text-anchor="middle">H</text>`;
  const gates = cx
    .map((layer, i) =>
      layer
        .map(([control, target]) => {
          const x = colX(i + 1);
          return (
            `<line class="curve" x1="${x}" x2="${x}" y1="${wireY(control)}" y2="${wireY(target) + radius}"/>` +
            `<circle class="dot" cx="${x}" cy="${wireY(control)}" r="3"/>` +
            `<circle class="curve" cx="${x}" cy="${wireY(target)}" r="${radius}"/>` +
            `<line class="curve" x1="${x - radius}" x2="${x + radius}" y1="${wireY(target)}" y2="${wireY(target)}"/>`
          );
        })
        .join(""),
    )
    .join("");
  return `${wires}${hadamard}${gates}<text class="tick" x="${RIGHT}" y="${BOTTOM + 30}" text-anchor="end">depth ${columns}</text>`;
}

const plotX = (n) => LEFT + ((RIGHT - LEFT) * (n - MIN_N)) / (MAX_N - MIN_N);
const plotY = (cz) => BOTTOM - ((BOTTOM - TOP) * cz) / MAX_CZ;

function plot(shape, n) {
  const line = (key) =>
    FEZ[key].cz
      .map((cz, i) => `${i ? "L" : "M"}${plotX(i + MIN_N)} ${plotY(cz)}`)
      .join("");
  const yTicks = [0, 10, 20, 30]
    .map(
      (cz) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${plotY(cz)}" y2="${plotY(cz)}"/><text class="tick" x="${LEFT - 8}" y="${plotY(cz) + 4}" text-anchor="end">${cz}</text>`,
    )
    .join("");
  const xTicks = [3, 8, 12, 16]
    .map(
      (q) =>
        `<text class="tick" x="${plotX(q)}" y="${BOTTOM + 20}" text-anchor="middle">${q}</text>`,
    )
    .join("");
  const cz = FEZ[shape].cz[n - MIN_N];
  return (
    `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}` +
    `<text class="tick" x="${LEFT}" y="${TOP - 6}">CZ gates on FakeFez</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 38}" text-anchor="end">qubits</text>` +
    `<path class="cool" d="${line("chain")}"/><path class="warm" d="${line("tree")}"/>` +
    `<line class="exact" x1="${plotX(n)}" x2="${plotX(n)}" y1="${TOP}" y2="${BOTTOM}"/>` +
    `<circle class="dot ${shape === "chain" ? "cool" : "warm"}" cx="${plotX(n)}" cy="${plotY(cz)}" r="4"/>`
  );
}

const fidelity = (cz) => (1 - CZ_ERROR) ** cz;

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="GHZ shape">
      <button type="button" data-shape="chain">chain</button>
      <button type="button" data-shape="tree">tree</button>
    </div>
    <label>qubits <output data-for="n"></output>
      <input type="range" data-for="n" min="${MIN_N}" max="${MAX_N}" value="8" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The GHZ circuit as written: one H, then CX gates in layers">
          <g class="circuit"></g>
        </svg>
        <figcaption>The circuit as written, one column per layer of the depth count</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Two-qubit gates after transpiling each shape for FakeFez">
          <g class="plot"></g>
        </svg>
        <figcaption>CZ gates after transpile at optimization level 3, chain in blue and tree in orange</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="n"]');
  let shape = "tree";

  function draw() {
    const n = Number(slider.value);
    const depth = layers(shape, n).length + 1;
    const chain = FEZ.chain.cz[n - MIN_N];
    const tree = FEZ.tree.cz[n - MIN_N];
    const cz = FEZ[shape].cz[n - MIN_N];
    const ns = FEZ[shape].ns[n - MIN_N];
    root.querySelector('output[data-for="n"]').textContent = String(n);
    root.querySelector(".circuit").innerHTML = circuit(shape, n);
    root.querySelector(".plot").innerHTML = plot(shape, n);
    root
      .querySelectorAll("[data-shape]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.shape === shape)),
      );
    root.querySelector(".readout").innerHTML =
      `The ${shape} is depth <b class="cool">${depth}</b> as written. ` +
      `On FakeFez it becomes <b class="warm">${cz}</b> CZ gates and runs ${ns} ns, so the gates alone keep (1 − 0.0039)<sup>${cz}</sup> = ${fidelity(cz).toFixed(3)} of the state. ` +
      (tree > chain
        ? `The tree needs ${tree - chain} more CZ than the chain at ${n} qubits: the doubling pairs are not neighbours on the heavy-hex lattice, and every SWAP that brings them together costs three CZ.`
        : `At ${n} qubits the pairs still fit the lattice, and the two shapes cost the same CZ count.`);
  }

  root.querySelectorAll("[data-shape]").forEach((b) =>
    b.addEventListener("click", () => {
      shape = b.dataset.shape;
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
