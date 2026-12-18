const X = [3, 6, 5, 8, 0, 1];
const Y = [4, 8, 12, 15, 2, 0];
const N = X.length;
const STEPS = 4 * N;

const ROWS = [
  { label: "x", value: (j) => X[j] },
  { label: "y", value: (j) => Y[j] },
  { label: "a", value: (j) => X[j] ** 2 },
  { label: "b", value: (j) => Y[j] ** 2 },
  { label: "c", value: (j) => X[j] ** 2 + Y[j] ** 2 },
  { label: "out", value: (j) => Math.sqrt(X[j] ** 2 + Y[j] ** 2) },
];
const OPS = [
  { row: 2, reads: [0] },
  { row: 3, reads: [1] },
  { row: 4, reads: [2, 3] },
  { row: 5, reads: [4] },
];
const TEMP_ROWS = new Set([2, 3, 4]);

const MODES = {
  temps: {
    label: "One array per line",
    code: "a = x.^2; b = y.^2; c = a .+ b; out = sqrt.(c)",
    order: (t) => ({ op: Math.floor(t / N), j: t % N }),
    stored: () => true,
    arrays: (k) => (k === 0 ? 0 : Math.floor((k - 1) / N) + 1),
    measured: "176 ms and 320 MB",
  },
  fused: {
    label: "Fused",
    code: "out = @. sqrt(x^2 + y^2)",
    order: (t) => ({ op: t % 4, j: Math.floor(t / 4) }),
    stored: (row) => !TEMP_ROWS.has(row),
    arrays: (k) => (k === 0 ? 0 : 1),
    measured: "45 ms and 80 MB",
  },
  inplace: {
    label: "In place",
    code: "@. out = sqrt(x^2 + y^2)",
    order: (t) => ({ op: t % 4, j: Math.floor(t / 4) }),
    stored: (row) => !TEMP_ROWS.has(row),
    arrays: () => 0,
    preset: true,
    measured: "12.7 ms and 0 bytes",
  },
};

function indexOf(mode, op, j) {
  return mode === MODES.temps ? op * N + j : j * 4 + op;
}

function memoryTraffic(mode, k) {
  let moved = 0;
  for (let t = 0; t < k; t++) {
    const { op } = mode.order(t);
    const step = OPS[op];
    moved += step.reads.filter((row) => mode.stored(row)).length;
    if (mode.stored(step.row)) moved += 1;
  }
  return moved;
}

function cellState(mode, k, row, j) {
  if (row < 2) {
    if (k === 0) return "";
    const { op, j: at } = mode.order(k - 1);
    return at === j && OPS[op].reads.includes(row) ? "kept" : "";
  }
  const op = row - 2;
  const t = indexOf(mode, op, j);
  if (t === k - 1) return "warm";
  if (!mode.stored(row)) {
    const now = k === 0 ? null : mode.order(k - 1);
    return now && now.j === j && now.op > op ? "kept" : "";
  }
  return t < k ? "cool" : "";
}

function cellText(mode, k, row, j) {
  if (row < 2) return String(ROWS[row].value(j));
  const t = indexOf(mode, row - 2, j);
  const state = cellState(mode, k, row, j);
  if (t < k && (mode.stored(row) || state)) return String(ROWS[row].value(j));
  if (row === 5 && mode.preset) return "0";
  return "";
}

function narrate(mode, k) {
  if (k === 0) {
    if (mode === MODES.inplace)
      return `<code>out</code> already exists, filled with old values. The loop will overwrite it and ask for no memory.`;
    return `Nothing has run. Each step below is one operation on one element.`;
  }
  const { op, j } = mode.order(k - 1);
  const row = ROWS[OPS[op].row];
  const value = row.value(j);
  if (k === STEPS)
    return `Done. At 10 million elements this takes <b class="${mode === MODES.temps ? "warm" : "cool"}">${mode.measured}</b> on our test machine.`;
  if (mode === MODES.temps)
    return `Line ${op + 1} runs over every element before line ${op + 2} starts. It writes <b>${row.label}[${j + 1}] = ${value}</b> into array <b class="warm">${row.label}</b>, which had to be allocated for this line alone.`;
  if (OPS[op].row === 5)
    return `<b>out[${j + 1}] = ${value}</b> is written to memory. Element ${j + 1} went through all four operations while it sat in a register.`;
  return `Element ${j + 1}: <b>${row.label} = ${value}</b> stays in a register. No array named <code>${row.label}</code> exists.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="How the expression is written">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "temps"}">${mode.label}</button>`,
        )
        .join("")}
    </div>
    <p><code class="expr"></code></p>
    <label>Operation <output></output>
      <input type="range" min="0" max="${STEPS}" step="1" value="0"></label>
    <ol class="cells" style="--cols: ${N + 1}" aria-hidden="true">
      ${ROWS.map(
        (row) =>
          `<li data-state="label">${row.label}</li>${X.map(() => "<li></li>").join("")}`,
      ).join("")}
    </ol>
    <dl class="screen">
      <div><dt>New arrays</dt><dd class="arrays"></dd></div>
      <div><dt>Values moved to or from memory</dt><dd class="moved"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const cells = [...root.querySelectorAll(".cells li")].filter(
    (cell) => cell.dataset.state !== "label",
  );
  let mode = MODES.temps;

  function draw() {
    const k = Number(slider.value);
    cells.forEach((cell, index) => {
      const row = Math.floor(index / N);
      const j = index % N;
      cell.dataset.state = cellState(mode, k, row, j);
      cell.textContent = cellText(mode, k, row, j);
    });
    root.querySelector(".expr").textContent = mode.code;
    root.querySelector("output").textContent = `${k} of ${STEPS}`;
    const arrays = root.querySelector(".arrays");
    arrays.textContent = String(mode.arrays(k));
    arrays.dataset.state = mode.arrays(k) > 1 ? "wrong" : "right";
    root.querySelector(".moved").textContent = String(memoryTraffic(mode, k));
    root.querySelector(".readout").innerHTML = narrate(mode, k);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      mode = MODES[button.dataset.mode];
      for (const other of buttons)
        other.setAttribute("aria-pressed", String(other === button));
      draw();
    });
  }
  slider.addEventListener("input", draw);
  draw();
}
