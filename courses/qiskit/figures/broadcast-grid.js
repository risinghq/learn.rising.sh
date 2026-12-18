const W = 400;
const H = 280;
const LEFT = 84;
const TOP = 64;
const CELL = 48;
const PAD = 6;
const OBSERVABLES = ["ZZZ", "XXX", "YYY"];

function computed(mode, n) {
  if (mode === "column") {
    return {
      shape: `(3, ${n})`,
      cells: OBSERVABLES.flatMap((_, r) =>
        Array.from({ length: n }, (__, c) => [r, c]),
      ),
    };
  }
  if (n === 1)
    return { shape: "(3,)", cells: OBSERVABLES.map((_, r) => [r, 0]) };
  if (n === 3)
    return { shape: "(3,)", cells: OBSERVABLES.map((_, r) => [r, r]) };
  return { shape: null, cells: [] };
}

function grid(n, cells) {
  const filled = new Set(cells.map(([r, c]) => `${r},${c}`));
  const rows = OBSERVABLES.map(
    (name, r) =>
      `<text class="tick" x="${LEFT - 12}" y="${TOP + r * CELL + CELL / 2 + 4}" text-anchor="end">${name}</text>`,
  ).join("");
  const columns = Array.from(
    { length: n },
    (_, c) =>
      `<text class="tick" x="${LEFT + c * CELL + CELL / 2}" y="${TOP - 12}" text-anchor="middle">θ${"₀₁₂₃₄₅"[c]}</text>`,
  ).join("");
  const boxes = OBSERVABLES.flatMap((_, r) =>
    Array.from({ length: n }, (__, c) => {
      const x = LEFT + c * CELL + PAD / 2;
      const y = TOP + r * CELL + PAD / 2;
      return `<rect class="${filled.has(`${r},${c}`) ? "area" : "axis"}" x="${x}" y="${y}" width="${CELL - PAD}" height="${CELL - PAD}" rx="4"/>`;
    }),
  ).join("");
  return `${rows}${columns}${boxes}<text class="tick" x="${LEFT}" y="${TOP + 3 * CELL + 28}">filled: an expectation value the estimator computes</text>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Observables array">
      <button type="button" data-mode="list">List, shape (3,)</button>
      <button type="button" data-mode="column">Column, shape (3, 1)</button>
    </div>
    <label>Parameter values <output data-for="n"></output>
      <input type="range" data-for="n" min="1" max="6" step="1" value="3" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grid of every observable and parameter value pair, with the pairs the estimator computes filled">
          <g class="grid"></g>
        </svg>
        <figcaption>Rows: the three observables. Columns: the parameter values.</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="n"]');
  let mode = "list";

  function draw() {
    const n = Number(slider.value);
    const { shape, cells } = computed(mode, n);
    root.querySelector('output[data-for="n"]').textContent = String(n);
    root.querySelector(".grid").innerHTML = grid(n, cells);
    root
      .querySelectorAll("[data-mode]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.mode === mode)),
      );
    const total = 3 * n;
    const observables = mode === "list" ? "(3,)" : "(3, 1)";
    root.querySelector(".readout").innerHTML =
      shape === null
        ? `Observables ${observables} and values (${n},) do not line up: <b class="warm">ValueError</b>, the shapes are not broadcastable. Nothing runs.`
        : `Observables ${observables} with values (${n},) give <code>evs</code> of shape <b class="cool">${shape}</b>: ${cells.length} of the ${total} pairs. ` +
          (cells.length === total
            ? "Every observable meets every value."
            : `The other ${total - cells.length} are never computed, and no error says so.`);
  }

  root.querySelectorAll("[data-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.mode;
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
