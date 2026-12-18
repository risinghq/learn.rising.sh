const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const N_MIN = 2;
const N_MAX = 40;
const LOG_MIN = 1;
const LOG_MAX = 16;
const LAPTOP = 2 ** 34;

const MODELS = [
  { key: "operator", cls: "warm", bytes: (n) => 16 * 4 ** n },
  { key: "statevector", cls: "cool", bytes: (n) => 16 * 2 ** n },
  { key: "sparse", cls: "curve", bytes: (n) => terms(n) * (2 * n + 16) },
];

const terms = (n) => 3 * (n - 1);
const x = (n) => LEFT + ((RIGHT - LEFT) * (n - N_MIN)) / (N_MAX - N_MIN);
const y = (bytes) =>
  BOTTOM -
  ((BOTTOM - TOP) * (Math.log10(bytes) - LOG_MIN)) / (LOG_MAX - LOG_MIN);

const UNITS = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
function size(bytes) {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${UNITS[unit]}`;
}

function axes() {
  const yTicks = [
    [3, "1 KB"],
    [6, "1 MB"],
    [9, "1 GB"],
    [12, "1 TB"],
    [15, "1 PB"],
  ]
    .map(
      ([p, label]) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(10 ** p)}" y2="${y(10 ** p)}"/><text class="tick" x="${LEFT - 8}" y="${y(10 ** p) + 4}" text-anchor="end">${label}</text>`,
    )
    .join("");
  const xTicks = [2, 10, 20, 30, 40]
    .map(
      (n) =>
        `<line class="axis" x1="${x(n)}" x2="${x(n)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(n)}" y="${BOTTOM + 20}" text-anchor="middle">${n}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${LEFT}" y="${TOP - 6}">memory</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">qubits</text>`;
}

function curve(model) {
  const points = [];
  for (let n = N_MIN; n <= N_MAX; n++)
    points.push(`${x(n)} ${y(model.bytes(n)).toFixed(1)}`);
  return `<path class="${model.cls}" d="M${points.join("L")}"/>`;
}

function verdict(n) {
  const dense = 16 * 4 ** n;
  if (dense <= LAPTOP / 4)
    return `All three fit. Composing two such Operators multiplies ${size(dense)} matrices: about 0.5 s at 11 qubits, eight times longer per qubit.`;
  if (dense <= LAPTOP)
    return `The Operator now fills a 16 GB laptop by itself. The state vector and the Pauli list are still small.`;
  if (16 * 2 ** n <= LAPTOP)
    return `No machine holds the Operator. The state vector still fits, up to 30 qubits.`;
  return `Neither dense object fits anywhere. The ${terms(n)} Pauli terms still take ${size(MODELS[2].bytes(n))}, which is why observables are SparsePauliOp.`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>qubits <output data-for="n"></output>
      <input type="range" data-for="n" min="${N_MIN}" max="${N_MAX}" value="12" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Memory of a Heisenberg chain as a dense Operator, as a state vector and as a SparsePauliOp, against the number of qubits, on a logarithmic scale">
          <defs><clipPath id="operator-memory-plot"><rect x="${LEFT}" y="${TOP}" width="${RIGHT - LEFT}" height="${BOTTOM - TOP}"/></clipPath></defs>
          <g class="axes">${axes()}</g>
          <g clip-path="url(#operator-memory-plot)">
            <line class="exact" x1="${LEFT}" x2="${RIGHT}" y1="${y(LAPTOP)}" y2="${y(LAPTOP)}"/>
            ${MODELS.map(curve).join("")}
            <g class="marker"></g>
          </g>
        </svg>
        <figcaption>Logarithmic scale. Orange: Operator, 16·4ⁿ bytes. Blue: one state vector, 16·2ⁿ bytes. Grey: the Heisenberg chain as a SparsePauliOp. Dashed: 16 GB of laptop memory</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="n"]');

  function draw() {
    const n = Number(slider.value);
    root.querySelector('output[data-for="n"]').textContent = String(n);
    root.querySelector(".marker").innerHTML =
      `<line class="axis" x1="${x(n)}" x2="${x(n)}" y1="${TOP}" y2="${BOTTOM}"/>` +
      MODELS.map(
        (m) =>
          `<circle class="dot ${m.cls === "curve" ? "" : m.cls}" cx="${x(n)}" cy="${y(m.bytes(n)).toFixed(1)}" r="4"/>`,
      ).join("");
    const [dense, vector, sparse] = MODELS.map((m) => m.bytes(n));
    root.querySelector(".readout").innerHTML =
      `Operator <b class="warm">${size(dense)}</b>, state vector <b class="cool">${size(vector)}</b>, SparsePauliOp ${size(sparse)} for ${terms(n)} terms. ` +
      verdict(n);
  }

  slider.addEventListener("input", draw);
  draw();
}
