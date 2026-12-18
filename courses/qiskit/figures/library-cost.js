const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const N_MIN = 2;
const N_MAX = 10;
const LOG_MAX = 3.3;
const ERROR = 0.003;
const HALF = Math.log(0.5) / Math.log(1 - ERROR);

const BLOCKS = {
  prep: {
    name: "Amplitude encoding",
    call: "StatePreparation",
    cx: [1, 4, 11, 26, 57, 120, 247, 502, 1013],
  },
  mcx: {
    name: "Multi-controlled X",
    call: "MCXGate",
    cx: [1, 6, 14, 36, 82, 122, 170, 226, 290],
  },
  qft: {
    name: "Fourier transform",
    call: "QFTGate",
    cx: [5, 9, 18, 26, 39, 51, 68, 84, 105],
  },
};

const x = (n) => LEFT + ((RIGHT - LEFT) * (n - N_MIN)) / (N_MAX - N_MIN);
const y = (count) => BOTTOM - ((BOTTOM - TOP) * Math.log10(count)) / LOG_MAX;
const cxAt = (block, n) => block.cx[n - N_MIN];

function axes() {
  const yTicks = [1, 10, 100, 1000]
    .map(
      (v) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${LEFT - 8}" y="${y(v) + 4}" text-anchor="end">${v.toLocaleString("en-US")}</text>`,
    )
    .join("");
  const xTicks = [2, 4, 6, 8, 10]
    .map(
      (n) =>
        `<line class="axis" x1="${x(n)}" x2="${x(n)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(n)}" y="${BOTTOM + 20}" text-anchor="middle">${n}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${LEFT}" y="${TOP - 6}">CX after transpiling</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">qubits</text>`;
}

function line(block, cls) {
  const points = block.cx.map((c, i) => `${x(N_MIN + i)} ${y(c).toFixed(1)}`);
  return `<path class="${cls}" d="M${points.join("L")}"/>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Library block">
      ${Object.entries(BLOCKS)
        .map(
          ([key, b], i) =>
            `<button type="button" data-block="${key}" aria-pressed="${i === 0}">${b.name}</button>`,
        )
        .join("")}
    </div>
    <label>qubits <output data-for="n"></output>
      <input type="range" data-for="n" min="${N_MIN}" max="${N_MAX}" value="8" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="CX gates after transpiling three library blocks, against the number of qubits, on a logarithmic scale">
          <g class="axes">${axes()}</g>
          <line class="exact" x1="${LEFT}" x2="${RIGHT}" y1="${y(HALF)}" y2="${y(HALF)}"/>
          <g class="lines"></g>
          <g class="marker"></g>
        </svg>
        <figcaption>Logarithmic scale. Orange: the chosen block. Grey: the other two. Dashed: ${Math.round(HALF)} CX, where half the runs hit a two-qubit error at ${ERROR * 100}% per gate</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="n"]');
  const buttons = [...root.querySelectorAll("button[data-block]")];
  let chosen = BLOCKS.prep;

  function draw() {
    const n = Number(slider.value);
    const count = cxAt(chosen, n);
    const clean = (1 - ERROR) ** count;
    root.querySelector('output[data-for="n"]').textContent = String(n);
    root.querySelector(".lines").innerHTML =
      Object.values(BLOCKS)
        .filter((b) => b !== chosen)
        .map((b) => line(b, "curve"))
        .join("") + line(chosen, "warm");
    root.querySelector(".marker").innerHTML =
      `<line class="axis" x1="${x(n)}" x2="${x(n)}" y1="${TOP}" y2="${BOTTOM}"/>` +
      `<circle class="dot warm" cx="${x(n)}" cy="${y(count).toFixed(1)}" r="4"/>`;
    root.querySelector(".readout").innerHTML =
      `${chosen.call} on ${n} qubits is one box in <code>count_ops()</code> and <b class="warm">${count.toLocaleString("en-US")}</b> CX after transpiling. ` +
      `At ${ERROR * 100}% error per CX, <b class="cool">${Math.round(clean * 100)}%</b> of runs see no two-qubit error.`;
  }

  for (const button of buttons)
    button.addEventListener("click", () => {
      chosen = BLOCKS[button.dataset.block];
      for (const b of buttons)
        b.setAttribute("aria-pressed", String(b === button));
      draw();
    });
  slider.addEventListener("input", draw);
  draw();
}
