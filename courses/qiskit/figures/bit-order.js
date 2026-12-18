const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const QUBITS = 3;
const WIRE_START = 70;
const WIRE_END = 200;
const BOX = 30;
const CHAR_X = [300, 270, 240];
const STRING_Y = 220;
const SLOT = (RIGHT - LEFT) / 2 ** QUBITS;
const BAR = 24;

const wireY = (k) => 60 + 55 * k;
const binary = (n) => n.toString(2).padStart(QUBITS, "0");

function circuit(bits) {
  return bits
    .map((bit, k) => {
      const y = wireY(k);
      const charX = CHAR_X[k];
      const gate = bit
        ? `<rect class="cool" x="${120 - BOX / 2}" y="${y - BOX / 2}" width="${BOX}" height="${BOX}" rx="3"/><text class="tick" x="120" y="${y + 5}" text-anchor="middle">X</text>`
        : "";
      return (
        `<text class="tick" x="${WIRE_START - 10}" y="${y + 4}" text-anchor="end">q${k}</text>` +
        `<line class="axis" x1="${WIRE_START}" x2="${WIRE_END}" y1="${y}" y2="${y}"/>` +
        gate +
        `<path class="${bit ? "cool" : "exact"}" d="M${WIRE_END} ${y}C${charX} ${y} ${charX} ${y} ${charX} ${STRING_Y - 22}"/>` +
        `<text class="tick" x="${charX}" y="${STRING_Y}" text-anchor="middle">${bit}</text>` +
        `<text class="tick" x="${charX}" y="${STRING_Y + 18}" text-anchor="middle">q${k}</text>`
      );
    })
    .join("");
}

function amplitudes(index) {
  const top = TOP + 20;
  const slots = Array.from({ length: 2 ** QUBITS }, (_, n) => {
    const x = LEFT + SLOT * (n + 0.5);
    const bar =
      n === index
        ? `<rect class="area" x="${x - BAR / 2}" y="${top}" width="${BAR}" height="${BOTTOM - top}"/>`
        : "";
    return (
      bar +
      `<text class="tick" x="${x}" y="${BOTTOM + 16}" text-anchor="middle">${n}</text>` +
      `<text class="tick" x="${x}" y="${BOTTOM + 32}" text-anchor="middle">${binary(n)}</text>`
    );
  }).join("");
  return (
    `<line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>` +
    `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${top}" y2="${BOTTOM}"/>` +
    `<text class="tick" x="${LEFT - 8}" y="${top + 4}" text-anchor="end">1</text>` +
    `<text class="tick" x="${LEFT - 8}" y="${BOTTOM + 4}" text-anchor="end">0</text>` +
    `<text class="tick" x="${LEFT}" y="${TOP}">|amplitude|² by index</text>` +
    slots
  );
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="X gates">
      ${Array.from({ length: QUBITS }, (_, k) => `<button type="button" data-qubit="${k}">X on q${k}</button>`).join("")}
    </div>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Three wires, q0 at the top, each leading to its character in the measured string, where q0 is on the right">
          <g class="circuit"></g>
        </svg>
        <figcaption>The diagram puts q0 at the top, and the string Qiskit prints puts it on the right</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The eight statevector entries, with the one that holds the state filled">
          <g class="amplitudes"></g>
        </svg>
        <figcaption>The statevector entry that holds the state: q0 moves it by 1, q1 by 2, q2 by 4</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const bits = Array(QUBITS).fill(0);

  function draw() {
    const index = bits.reduce((sum, bit, k) => sum + bit * 2 ** k, 0);
    const terms = bits.flatMap((bit, k) => (bit ? [2 ** k] : [])).toReversed();
    root.querySelector(".circuit").innerHTML = circuit(bits);
    root.querySelector(".amplitudes").innerHTML = amplitudes(index);
    root
      .querySelectorAll("[data-qubit]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(bits[b.dataset.qubit] === 1)),
      );
    root.querySelector(".readout").innerHTML =
      `get_counts() gives <b class="cool">'${binary(index)}'</b>, read q2 q1 q0 from left to right. ` +
      `get_int_counts() gives <b class="cool">${index}</b>` +
      (terms.length > 1 ? ` = ${terms.join(" + ")}` : "") +
      `, and the statevector holds the state at index ${index}.`;
  }

  root.querySelectorAll("[data-qubit]").forEach((b) =>
    b.addEventListener("click", () => {
      bits[b.dataset.qubit] ^= 1;
      draw();
    }),
  );
  draw();
}
