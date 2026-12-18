const W = 560;
const H = 250;
const N = 8;
const P = 0.98;
const EXACT = 0.887;
const GATES = [0, 1, 2].flatMap(() =>
  Array.from({ length: N - 1 }, (_, i) => [N - 2 - i, N - 1 - i]),
);
const LEFT = 34;
const RIGHT = 40;
const TOP = 26;
const ROW = 24;
const DX = (W - LEFT - RIGHT) / GATES.length;

const gx = (i) => LEFT + DX * (i + 0.5);
const wy = (q) => TOP + ROW * q;

function walk() {
  const z = Array(N).fill(true);
  const steps = [{ z: [...z], damps: [] }];
  const damps = [];
  for (let i = GATES.length - 1; i >= 0; i--) {
    const [c, t] = GATES[i];
    damps[i] = z[c] || z[t];
    if (z[t]) z[c] = !z[c];
    steps.push({ z: [...z], damps: [...damps] });
  }
  return steps;
}

const STEPS = walk();

function wires() {
  return Array.from(
    { length: N },
    (_, q) =>
      `<line class="axis" x1="${LEFT - 6}" x2="${W - RIGHT + 18}" y1="${wy(q)}" y2="${wy(q)}"/>` +
      `<text class="tick" x="${LEFT - 12}" y="${wy(q) + 4}" text-anchor="end">${q}</text>`,
  ).join("");
}

function gate([c, t], i, walked, damps) {
  const tone = !walked ? "curve" : damps ? "warm" : "axis";
  const dot = !walked ? "dot" : damps ? "dot warm" : "axis";
  const x = gx(i);
  return (
    `<line class="${tone}" x1="${x}" x2="${x}" y1="${wy(c)}" y2="${wy(t) + 6}"/>` +
    `<circle class="${dot}" cx="${x}" cy="${wy(c)}" r="3.5"/>` +
    `<circle class="${tone}" cx="${x}" cy="${wy(t)}" r="6"/>` +
    `<line class="${tone}" x1="${x - 6}" x2="${x + 6}" y1="${wy(t)}" y2="${wy(t)}"/>`
  );
}

function cut(k, z) {
  const x = k === 0 ? W - RIGHT + 6 : gx(GATES.length - k) - DX / 2;
  const marks = z
    .map((on, q) =>
      on
        ? `<rect class="warm" x="${x - 5.5}" y="${wy(q) - 8}" width="11" height="16" rx="2"/>` +
          `<text class="tick" x="${x}" y="${wy(q) + 4}" text-anchor="middle">Z</text>`
        : "",
    )
    .join("");
  const stops = [TOP - 16];
  z.forEach((on, q) => on && stops.push(wy(q) - 8, wy(q) + 8));
  stops.push(wy(N - 1) + 16);
  let line = "";
  for (let i = 0; i < stops.length; i += 2) {
    if (stops[i + 1] > stops[i]) {
      line += `<line class="exact" x1="${x}" x2="${x}" y1="${stops[i]}" y2="${stops[i + 1]}"/>`;
    }
  }
  return line + marks;
}

function readout(k) {
  const { z, damps } = STEPS[k];
  const d = damps.filter(Boolean).length;
  const carriers = z.flatMap((on, q) => (on ? [q] : [])).join(", ");
  if (k === 0)
    return `At the measurement the observable is Z on all eight qubits. Slide to walk it back through the <code>cx</code> gates, last gate first.`;
  const head = `${k} of ${GATES.length} gates walked back, <b class="warm">${d}</b> of them touch a qubit that carries Z. Z now sits on qubits ${carriers}.`;
  const damping = `The damping factor is 0.98<sup>${d}</sup> = <b class="warm">${(P ** d).toFixed(3)}</b>`;
  const factor =
    d === k
      ? `${damping}, so far every walked gate damps.`
      : `${damping}, where counting every walked gate gives 0.98<sup>${k}</sup> = ${(P ** k).toFixed(3)}.`;
  if (k < GATES.length) return `${head} ${factor}`;
  return `${head} ${factor} With the exact value ${EXACT}, that predicts <b class="warm">${(EXACT * P ** d).toFixed(4)}</b>; Aer gives 0.7247. Counting all ${GATES.length} gates predicts ${(EXACT * P ** k).toFixed(2)}.`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Gates walked back <output data-for="k"></output>
      <input type="range" data-for="k" min="0" max="${GATES.length}" step="1" value="0" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The 21 cx gates of the transpiled efficient_su2 circuit on 8 qubits, with the Z observable walked back from the measurement through them">
          <g class="board"></g>
          <text class="tick" x="${W / 2}" y="${H - 8}" text-anchor="middle">cx gates in circuit order; the single-qubit gates are left out</text>
        </svg>
        <figcaption>Which noisy <code>cx</code> gates can reach <code>ZZZZZZZZ</code></figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="k"]');

  function draw() {
    const k = Number(slider.value);
    const { z, damps } = STEPS[k];
    root.querySelector('output[data-for="k"]').textContent =
      `${k} of ${GATES.length}`;
    root.querySelector(".board").innerHTML =
      wires() +
      GATES.map((g, i) => gate(g, i, i >= GATES.length - k, damps[i])).join(
        "",
      ) +
      cut(k, z);
    root.querySelector(".readout").innerHTML = readout(k);
  }

  slider.addEventListener("input", draw);
  draw();
}
