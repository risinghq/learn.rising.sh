const W = 400;
const H = 200;
const N = 7;
const GATES = [
  [0, 4],
  [6, 1],
];
const LEFT = 35;
const STEP_X = (W - 2 * LEFT) / (N - 1);
const Y = 90;
const R = 17;

function events() {
  const at = Array.from({ length: N }, (_, p) => p);
  const out = [];
  for (const [u, v] of GATES) {
    let a = at.indexOf(u);
    const b = at.indexOf(v);
    const dir = Math.sign(b - a);
    while (Math.abs(b - a) > 1) {
      [at[a], at[a + dir]] = [at[a + dir], at[a]];
      out.push({ kind: "swap", a, b: a + dir, at: [...at] });
      a += dir;
    }
    out.push({ kind: "cx", u, v, a, b, at: [...at] });
  }
  return out;
}

const EVENTS = events();
const SWAPS = EVENTS.filter((e) => e.kind === "swap").length;

const x = (p) => LEFT + STEP_X * p;

function line(event) {
  const links = Array.from(
    { length: N - 1 },
    (_, p) =>
      `<line class="axis" x1="${x(p) + R}" x2="${x(p + 1) - R}" y1="${Y}" y2="${Y}"/>`,
  ).join("");
  if (!event) return links;
  const tone = event.kind === "swap" ? "warm" : "cool";
  return (
    links +
    `<line class="${tone}" style="stroke-width:4px;stroke-linecap:round" x1="${Math.min(x(event.a), x(event.b)) + R}" x2="${Math.max(x(event.a), x(event.b)) - R}" y1="${Y}" y2="${Y}"/>`
  );
}

function qubits(at, event) {
  return at
    .map((q, p) => {
      const lit = event && (p === event.a || p === event.b);
      const ring = lit
        ? `class="${event.kind === "swap" ? "warm" : "cool"}" style="stroke-width:3px"`
        : `class="axis"`;
      return (
        `<circle ${ring} cx="${x(p)}" cy="${Y}" r="${R}"/>` +
        `<text class="tick" x="${x(p)}" y="${Y + 4}" text-anchor="middle">q${q}</text>` +
        `<text class="tick" x="${x(p)}" y="${Y + R + 22}" text-anchor="middle">${p}</text>`
      );
    })
    .join("");
}

function readout(step) {
  if (step === 0)
    return `Each virtual qubit q starts on the physical qubit with its number. The first <code>cx</code> needs q0 and q4, which are four hops apart on the line.`;
  const event = EVENTS[step - 1];
  const done = EVENTS.slice(0, step).filter((e) => e.kind === "swap").length;
  if (event.kind === "swap") {
    const moved = event.at[event.b];
    return `Swap ${done} of ${SWAPS}: physical qubits ${event.a} and ${event.b} trade states, so q${moved} moves to ${event.b}. The swap is written on physical wires, not on the names of the states that sit there.`;
  }
  const end =
    step === EVENTS.length
      ? ` q0 ends on physical qubit ${event.at.indexOf(0)} and q6 on ${event.at.indexOf(6)}. The output only equals the input once you know these final positions.`
      : " Every state between them has shifted one place.";
  return `The <code>cx</code> on q${event.u} and q${event.v} runs on physical qubits ${event.a} and ${event.b}, which are neighbours.${end}`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Step <output data-for="step"></output>
      <input type="range" data-for="step" min="0" max="${EVENTS.length}" step="1" value="0" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Seven physical qubits on a line, each holding a virtual qubit, as BasicSwap inserts swaps for cx(0, 4) and cx(6, 1)">
          <g class="board"></g>
          <text class="tick" x="${W / 2}" y="${H - 6}" text-anchor="middle">physical qubit</text>
        </svg>
        <figcaption>BasicSwap on a line of 7 qubits, for <code>cx(0, 4)</code> then <code>cx(6, 1)</code></figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="step"]');

  function draw() {
    const step = Number(slider.value);
    const event = step === 0 ? null : EVENTS[step - 1];
    const at = event ? event.at : Array.from({ length: N }, (_, p) => p);
    root.querySelector('output[data-for="step"]').textContent =
      `${step} of ${EVENTS.length}`;
    root.querySelector(".board").innerHTML = line(event) + qubits(at, event);
    root.querySelector(".readout").innerHTML = readout(step);
  }

  slider.addEventListener("input", draw);
  draw();
}
