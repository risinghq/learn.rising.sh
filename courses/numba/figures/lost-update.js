const SCHEDULE = [
  ["A", "read"],
  ["B", "read"],
  ["A", "write"],
  ["B", "write"],
  ["A", "read"],
  ["A", "write"],
  ["B", "read"],
  ["A", "read"],
  ["B", "write"],
  ["A", "write"],
  ["B", "read"],
  ["B", "write"],
];
const THREADS = ["A", "B"];

const MODES = {
  shared: { label: "Shared counts", merges: false },
  local: { label: "Counts per thread", merges: true },
};

function lastStep(mode) {
  return SCHEDULE.length + (mode.merges ? 1 : 0);
}

function describe(mode, [who, op], seen) {
  const place = mode.merges ? `${who}'s count` : "the bin";
  if (op === "read") return `${who} reads ${place}: ${seen}`;
  return `${who} writes ${place}: ${seen} + 1 = ${seen + 1}`;
}

function replay(mode, steps) {
  const store = mode.merges ? { A: 0, B: 0 } : { bin: 0 };
  const held = { A: 0, B: 0 };
  const adds = { A: 0, B: 0 };
  const lines = [];
  let note = "";
  for (const [who, op] of SCHEDULE.slice(0, steps)) {
    const key = mode.merges ? who : "bin";
    if (op === "read") {
      held[who] = store[key];
      note = `${who} reads <b>${held[who]}</b> into a register. Nothing has changed yet.`;
    } else {
      const stale = store[key] !== held[who];
      note = stale
        ? `${who} writes <b class="warm">${held[who] + 1}</b>, but the bin already held ${store[key]}. The other thread's add is <b class="warm">lost</b>.`
        : `${who} writes <b class="cool">${held[who] + 1}</b>.`;
      store[key] = held[who] + 1;
      adds[who]++;
    }
    lines.push(describe(mode, [who, op], held[who]));
  }
  const bin = mode.merges
    ? steps > SCHEDULE.length
      ? store.A + store.B
      : 0
    : store.bin;
  if (mode.merges && steps > SCHEDULE.length) {
    lines.push(`after the loop: bin = ${store.A} + ${store.B} = ${bin}`);
    note = `After the loop, one thread adds the per-thread counts: <b class="cool">${bin}</b>, all six adds.`;
  } else if (!mode.merges && steps === SCHEDULE.length)
    note = `Both threads are done. Six adds ran and the bin holds <b class="warm">${bin}</b>. No error, just a wrong count.`;
  return { store, adds, bin, lines, note };
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Counts">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "shared"}">${mode.label}</button>`,
        )
        .join("")}
    </div>
    <label>Step <output></output>
      <input type="range" min="0" step="1" value="0"></label>
    <ol class="log"></ol>
    <dl class="screen">
      <div><dt>Adds run</dt><dd class="adds"></dd></div>
      <div><dt>Bin</dt><dd class="bin"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const log = root.querySelector(".log");
  let mode = MODES.shared;

  function draw() {
    slider.max = String(lastStep(mode));
    const steps = Math.min(Number(slider.value), lastStep(mode));
    const { adds, bin, lines, note } = replay(mode, steps);
    const total = THREADS.reduce((sum, who) => sum + adds[who], 0);
    log.innerHTML = lines
      .map(
        (line, k) =>
          `<li${k === lines.length - 1 ? ' aria-current="step"' : ' data-state="applied"'}><code>${line}</code></li>`,
      )
      .join("");
    root.querySelector("output").textContent = `${steps} of ${lastStep(mode)}`;
    root.querySelector(".adds").textContent = String(total);
    const binNode = root.querySelector(".bin");
    const finished = steps === lastStep(mode);
    binNode.textContent = mode.merges && !finished ? "not yet" : String(bin);
    binNode.dataset.state = finished ? (bin === total ? "right" : "wrong") : "";
    root.querySelector(".readout").innerHTML =
      note ||
      `Threads A and B each add 1 to the same bin three times. Move the slider to step through the reads and writes.`;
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
