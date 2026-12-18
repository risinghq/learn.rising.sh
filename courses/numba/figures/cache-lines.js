const SIZE = 8;
const SLOTS = 4;
const READS = SIZE * SIZE;

const MODES = {
  rows: { label: "Row by row", at: (t) => [Math.floor(t / SIZE), t % SIZE] },
  columns: {
    label: "Column by column",
    at: (t) => [t % SIZE, Math.floor(t / SIZE)],
  },
};

function replay(mode, reads) {
  let cache = [];
  let loads = 0;
  let last = null;
  for (let t = 0; t < reads; t++) {
    const [row] = mode.at(t);
    const hit = cache.includes(row);
    const dropped = hit || cache.length < SLOTS ? null : cache[0];
    if (!hit) loads++;
    cache = [...cache.filter((line) => line !== row), row].slice(-SLOTS);
    last = { hit, dropped };
  }
  return { cache, loads, last };
}

function narrate(mode, reads, { loads, last }) {
  if (reads === 0)
    return `Each row of this 8 by 8 array of <b>float64</b> is one 64-byte cache line. The cache holds ${SLOTS} lines.`;
  const [i, j] = mode.at(reads - 1);
  const where = `<b>a[${i}, ${j}]</b>`;
  if (reads === READS)
    return `All ${READS} values read, with <b class="${loads === SIZE ? "cool" : "warm"}">${loads}</b> lines loaded from memory.${loads === SIZE ? " Each line came in once and all eight of its values were used." : " Every read loaded a line, and each line was dropped before the loop came back to it."}`;
  if (last.hit)
    return `Read ${where}. Row ${i} is already in the cache: a <b class="cool">hit</b>, almost free.`;
  if (last.dropped === null)
    return `Read ${where}. Row ${i} is not in the cache, so the core waits for memory and loads the whole line: a <b class="warm">miss</b>.`;
  return `Read ${where}. Row ${i} is not in the cache: a <b class="warm">miss</b>. The cache is full, so it drops row ${last.dropped}, the line used longest ago.`;
}

function stateOf(mode, reads, cache, i, j) {
  const t = reads - 1;
  const [ci, cj] = t >= 0 ? mode.at(t) : [-1, -1];
  if (i === ci && j === cj) return "current";
  return cache.includes(i) ? "kept" : "";
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Loop order">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "rows"}">${mode.label}</button>`,
        )
        .join("")}
    </div>
    <label>Reads <output></output>
      <input type="range" min="0" max="${READS}" step="1" value="0"></label>
    <ol class="cells" style="--cols: ${SIZE}" aria-hidden="true">
      ${"<li></li>".repeat(READS)}
    </ol>
    <dl class="screen">
      <div><dt>In cache</dt><dd class="cache"></dd></div>
      <div><dt>Lines loaded</dt><dd class="loads"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const cells = root.querySelectorAll(".cells li");
  let mode = MODES.rows;

  function draw() {
    const reads = Number(slider.value);
    const result = replay(mode, reads);
    const done = new Set(
      Array.from({ length: reads }, (_, t) => mode.at(t).join()),
    );
    cells.forEach((cell, k) => {
      const i = Math.floor(k / SIZE);
      const j = k % SIZE;
      const state = stateOf(mode, reads, result.cache, i, j);
      cell.dataset.state =
        state === "current" ? (result.last.hit ? "cool" : "warm") : state;
      cell.textContent = done.has(`${i},${j}`) ? "•" : "";
    });
    root.querySelector("output").textContent = `${reads} of ${READS}`;
    root.querySelector(".cache").textContent = result.cache.length
      ? `rows ${result.cache.toSorted((a, b) => a - b).join(", ")}`
      : "empty";
    const loads = root.querySelector(".loads");
    loads.textContent = String(result.loads);
    loads.dataset.state =
      reads === 0
        ? ""
        : result.loads > Math.ceil(reads / SIZE)
          ? "wrong"
          : "right";
    root.querySelector(".readout").innerHTML = narrate(mode, reads, result);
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
