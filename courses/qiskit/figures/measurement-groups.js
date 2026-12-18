const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const N_MIN = 2;
const N_MAX = 40;
const Y_MAX = 120;
const SHOTS = 4096;

const MODELS = {
  ising: {
    name: "Ising",
    terms: (n) => 2 * n - 1,
    groups: 2,
    bases: "all Z, then all X",
  },
  heisenberg: {
    name: "Heisenberg",
    terms: (n) => 3 * (n - 1),
    groups: 3,
    bases: "all X, all Y, then all Z",
  },
};

const x = (n) => LEFT + ((RIGHT - LEFT) * (n - N_MIN)) / (N_MAX - N_MIN);
const y = (count) => BOTTOM - ((BOTTOM - TOP) * count) / Y_MAX;
const format = (n) => n.toLocaleString("en-US");

function axes() {
  const yTicks = [0, 40, 80, 120]
    .map(
      (v) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${LEFT - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
    )
    .join("");
  const xTicks = [2, 10, 20, 30, 40]
    .map(
      (n) =>
        `<line class="axis" x1="${x(n)}" x2="${x(n)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(n)}" y="${BOTTOM + 20}" text-anchor="middle">${n}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${LEFT}" y="${TOP - 6}">circuits to run</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">spins</text>`;
}

function line(count, cls) {
  const points = [];
  for (let n = N_MIN; n <= N_MAX; n++)
    points.push(`${x(n)} ${y(count(n)).toFixed(1)}`);
  return `<path class="${cls}" d="M${points.join("L")}"/>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Hamiltonian">
      ${Object.entries(MODELS)
        .map(
          ([key, m], i) =>
            `<button type="button" data-model="${key}" aria-pressed="${i === 0}">${m.name}</button>`,
        )
        .join("")}
    </div>
    <label>spins <output data-for="n"></output>
      <input type="range" data-for="n" min="${N_MIN}" max="${N_MAX}" value="4" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Number of measurement circuits against the number of spins: one per Pauli term, or one per group of qubit-wise commuting terms">
          <g class="axes">${axes()}</g>
          <g class="lines"></g>
          <g class="marker"></g>
        </svg>
        <figcaption>Orange: one circuit per Pauli term. Blue: one circuit per group of qubit-wise commuting terms</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="n"]');
  const buttons = [...root.querySelectorAll("button[data-model]")];
  let model = MODELS.ising;

  function draw() {
    const n = Number(slider.value);
    const terms = model.terms(n);
    root.querySelector('output[data-for="n"]').textContent = String(n);
    root.querySelector(".lines").innerHTML =
      line(model.terms, "warm") + line(() => model.groups, "cool");
    root.querySelector(".marker").innerHTML =
      `<line class="axis" x1="${x(n)}" x2="${x(n)}" y1="${TOP}" y2="${BOTTOM}"/>` +
      `<circle class="dot warm" cx="${x(n)}" cy="${y(terms).toFixed(1)}" r="4"/>` +
      `<circle class="dot cool" cx="${x(n)}" cy="${y(model.groups).toFixed(1)}" r="4"/>`;
    root.querySelector(".readout").innerHTML =
      `${model.name} on ${n} spins has ${terms} terms. One circuit each at ${format(SHOTS)} shots is <b class="warm">${format(terms * SHOTS)}</b> shots. ` +
      `Grouped, it is ${model.groups} circuits (${model.bases}) and <b class="cool">${format(model.groups * SHOTS)}</b> shots, at any length.`;
  }

  for (const button of buttons)
    button.addEventListener("click", () => {
      model = MODELS[button.dataset.model];
      for (const b of buttons)
        b.setAttribute("aria-pressed", String(b === button));
      draw();
    });
  slider.addEventListener("input", draw);
  draw();
}
