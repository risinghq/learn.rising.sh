const N = 3;
const GATES = [
  { name: "h", qubits: [0] },
  { name: "cx", qubits: [0, 1] },
  { name: "cx", qubits: [1, 2] },
  { name: "s", qubits: [2] },
  { name: "h", qubits: [2] },
  { name: "t", qubits: [0] },
];
const CLIFFORD = GATES.length - 1;
const EXPLAIN = {
  h: "h swaps X and Z on its qubit; Y becomes −Y.",
  s: "s turns X into Y and Y into −X; Z stays.",
  cx: "cx copies X from control to target and Z from target to control.",
};

function start() {
  return Array.from({ length: N }, (_, row) => ({
    sign: 0,
    x: Array(N).fill(0),
    z: Array.from({ length: N }, (__, q) => Number(q === row)),
  }));
}

function apply(rows, { name, qubits: [a, b] }) {
  for (const r of rows) {
    if (name === "h") {
      r.sign ^= r.x[a] & r.z[a];
      [r.x[a], r.z[a]] = [r.z[a], r.x[a]];
    } else if (name === "s") {
      r.sign ^= r.x[a] & r.z[a];
      r.z[a] ^= r.x[a];
    } else if (name === "cx") {
      r.sign ^= r.x[a] & r.z[b] & (r.x[b] ^ r.z[a] ^ 1);
      r.x[b] ^= r.x[a];
      r.z[a] ^= r.z[b];
    }
  }
}

function pauli(r, q) {
  return ["I", "Z", "X", "Y"][2 * r.x[q] + r.z[q]];
}

function tableau(steps) {
  const rows = start();
  GATES.slice(0, Math.min(steps, CLIFFORD)).forEach((g) => apply(rows, g));
  return rows;
}

function cell(text, state) {
  return `<li${state ? ` data-state="${state}"` : ""}>${text}</li>`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Gates applied <output data-for="steps"></output>
      <input type="range" data-for="steps" min="0" max="${GATES.length}" step="1" value="0" />
    </label>
    <ol class="circuit cells" style="--cols: ${GATES.length}; --cell: 3.75rem" aria-label="The circuit, one gate per cell"></ol>
    <ol class="rows cells" style="--cols: ${N + 1}; --cell: 3.25rem" aria-label="The three stabilizer rows, one Pauli per qubit"></ol>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="steps"]');

  function draw() {
    const steps = Number(slider.value);
    const rows = tableau(steps);
    const before = tableau(Math.max(0, steps - 1));
    const gate = GATES[steps - 1];
    const columns = Array.from({ length: N }, (_, k) => N - 1 - k);
    const split = steps > CLIFFORD;

    root.querySelector('output[data-for="steps"]').textContent = String(steps);
    root.querySelector(".circuit").innerHTML = GATES.map((g, i) =>
      cell(
        `${g.name} ${g.qubits.join(" ")}`,
        i === steps - 1
          ? i === CLIFFORD
            ? "warm"
            : "on"
          : i < steps
            ? "kept"
            : "",
      ),
    ).join("");
    root.querySelector(".rows").innerHTML = [
      cell("", "label"),
      ...columns.map((q) => cell(`q${q}`, "label")),
      ...rows.flatMap((r, i) => [
        cell(r.sign ? "−" : "+", "label"),
        ...columns.map((q) => {
          const p = pauli(r, q);
          if (split && q === 0 && (p === "X" || p === "Y"))
            return cell(p === "X" ? "X+Y" : "Y−X", "warm");
          return cell(p, pauli(before[i], q) !== p ? "cool" : "");
        }),
      ]),
    ].join("");

    const bits = 2 * 500 * (2 * 500 + 1);
    const readout = root.querySelector(".readout");
    if (steps === 0) {
      readout.innerHTML = `The state |000⟩ is fixed by Z on each qubit: three rows of ${2 * N} bits and a sign. The state vector would hold ${2 ** N} amplitudes.`;
    } else if (!split) {
      readout.innerHTML = `${EXPLAIN[gate.name]} Each gate rewrites every row in <b class="cool">O(n)</b> bit operations. At 500 qubits the tableau is ${(bits / 8 / 1000).toFixed(0)} KB; the state vector would need 2<sup>500</sup> amplitudes.`;
    } else {
      const sums = rows.filter((r) => ["X", "Y"].includes(pauli(r, 0))).length;
      readout.innerHTML = `t is not Clifford. It turns X into (X+Y)/√2, a sum of two Paulis, so <b class="warm">${sums} of ${N} rows</b> no longer fit in a row of bits. Each further t can double the terms again: k of them, up to 2<sup>k</sup> strings.`;
    }
  }

  slider.addEventListener("input", draw);
  draw();
}
