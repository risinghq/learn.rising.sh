const XS = [3, 1, 4, 1, 5, 9, 2, 6];
const N = XS.length;
const LANES = 4;
const BOX = 16;

const MODES = {
  typed: {
    label: "Vector{Float64}",
    code: "xs = Float64[3, 1, 4, 1, 5, 9, 2, 6]",
    width: 1,
    steps: (j) => [
      {
        text: `load xs[${j + 1}], a Float64 stored in the array itself`,
        state: "right",
      },
      { text: "add it to s with one machine instruction", state: "right" },
    ],
    boxes: false,
    measured: "11.6 ms and 0 bytes",
  },
  boxed: {
    label: "Vector{Any}",
    code: "xs = Any[3.0, 1.0, 4.0, 1.0, 5.0, 9.0, 2.0, 6.0]",
    width: 1,
    steps: (j) => [
      {
        text: `load xs[${j + 1}], a pointer to a box somewhere else`,
        state: "wrong",
      },
      { text: "read the type tag in the box: Float64", state: "wrong" },
      {
        text: "look up the method of + for (Float64, Float64)",
        state: "wrong",
      },
      { text: "add the two numbers", state: "right" },
      {
        text: `put the result in a new ${BOX}-byte box, since s has no fixed type`,
        state: "wrong",
      },
    ],
    boxes: true,
    measured: "228 ms and 160 MB",
  },
  simd: {
    label: "@simd",
    code: "@simd for x in xs; s += x; end",
    width: LANES,
    steps: (j) => [
      {
        text: `load xs[${j + 1}] to xs[${j + LANES}] into one wide register`,
        state: "right",
      },
      {
        text: `add each of the ${LANES} to its own running sum, all in one instruction`,
        state: "right",
      },
    ],
    boxes: false,
    measured: "3.73 ms and 0 bytes",
  },
};

function iterations(mode) {
  return N / mode.width;
}

function laneSums(k) {
  const sums = Array.from({ length: LANES }, () => 0);
  for (let j = 0; j < k * LANES; j++) sums[j % LANES] += XS[j];
  return sums;
}

function partialSum(mode, k) {
  if (mode === MODES.simd) {
    const sums = laneSums(k);
    return k === iterations(mode)
      ? String(sums.reduce((a, b) => a + b, 0))
      : sums.join(", ");
  }
  return String(XS.slice(0, k).reduce((a, b) => a + b, 0));
}

function cellState(mode, k, j) {
  const done = k * mode.width;
  if (j >= done) return "";
  return j >= done - mode.width ? "warm" : "cool";
}

function narrate(mode, k) {
  if (k === 0)
    return "Nothing has run. Move the slider to step through the loop.";
  if (k === iterations(mode)) {
    const lead =
      mode === MODES.simd
        ? "The four running sums are added at the end, in a different order from the plain loop, so the last digits can differ."
        : `Done after ${N} elements.`;
    return `${lead} At 10 million elements this takes <b class="${mode === MODES.boxed ? "warm" : "cool"}">${mode.measured}</b> on our test machine.`;
  }
  if (mode === MODES.boxed)
    return `Element ${k} left a box behind. The garbage collector must find and free every one of them.`;
  if (mode === MODES.simd)
    return `Elements ${k * LANES - LANES + 1} to ${k * LANES} were added at once.`;
  return `Element ${k} was added. Nothing was written to memory except <code>s</code>, which stays in a register.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Element type of the array">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "typed"}">${mode.label}</button>`,
        )
        .join("")}
    </div>
    <p><code class="expr"></code></p>
    <label>Loop step <output></output>
      <input type="range" min="0" step="1" value="0"></label>
    <ol class="cells" style="--cols: ${N + 1}" aria-hidden="true">
      <li data-state="label">xs</li>${XS.map((x) => `<li>${x}</li>`).join("")}
      <li data-state="label">bytes</li>${XS.map(() => "<li></li>").join("")}
    </ol>
    <ul class="items"></ul>
    <dl class="screen">
      <div><dt>s</dt><dd class="sum"></dd></div>
      <div><dt>Bytes allocated</dt><dd class="bytes"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const cells = [...root.querySelectorAll(".cells li")].filter(
    (cell) => cell.dataset.state !== "label",
  );
  let mode = MODES.typed;

  function draw() {
    const k = Number(slider.value);
    const total = iterations(mode);
    cells.forEach((cell, index) => {
      const j = index % N;
      if (index < N) {
        cell.dataset.state = cellState(mode, k, j);
        return;
      }
      const boxed = mode.boxes && j < k;
      cell.dataset.state = boxed ? (j === k - 1 ? "warm" : "kept") : "";
      cell.textContent = boxed ? String(BOX) : "";
    });
    root.querySelector(".expr").textContent = mode.code;
    root.querySelector("output").textContent = `${k} of ${total}`;
    root.querySelector(".items").innerHTML =
      k === 0
        ? ""
        : mode
            .steps((k - 1) * mode.width)
            .map((step) => `<li data-state="${step.state}">${step.text}</li>`)
            .join("");
    root.querySelector(".sum").textContent = partialSum(mode, k);
    const bytes = mode.boxes ? k * BOX : 0;
    const shown = root.querySelector(".bytes");
    shown.textContent = String(bytes);
    shown.dataset.state = bytes > 0 ? "wrong" : "right";
    root.querySelector(".readout").innerHTML = narrate(mode, k);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      mode = MODES[button.dataset.mode];
      for (const other of buttons)
        other.setAttribute("aria-pressed", String(other === button));
      slider.max = String(iterations(mode));
      slider.value = String(Math.min(Number(slider.value), iterations(mode)));
      draw();
    });
  }
  slider.max = String(iterations(mode));
  slider.addEventListener("input", draw);
  draw();
}
