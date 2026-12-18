const N = 8;
const AMPLITUDE = 2.4;
const MODES = {
  1: [{ k: 1, weight: 1 }],
  2: [{ k: 2, weight: 1 }],
  3: [{ k: 3, weight: 1 }],
  "1 + 3": [
    { k: 1, weight: 0.6, part: "warm" },
    { k: 3, weight: 0.4, part: "cool" },
  ],
};

const omega = (k) => 2 * Math.sin((k * Math.PI) / (2 * (N + 1)));
const shape = (k, j) => Math.sin((j * k * Math.PI) / (N + 1));
const positions = Array.from({ length: N + 2 }, (_, j) => j);

function path(ys) {
  return `M${positions.map((x, j) => `${x},${-ys[j]}`).join(" ")}`;
}

function displacement(terms, t) {
  return positions.map((j) =>
    terms.reduce(
      (sum, { k, weight }) =>
        sum + AMPLITUDE * weight * shape(k, j) * Math.cos(omega(k) * t),
      0,
    ),
  );
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Mode">
      ${Object.keys(MODES)
        .map(
          (name) =>
            `<button type="button" data-mode="${name}">${name === "1 + 3" ? "modes 1 + 3" : `mode ${name}`}</button>`,
        )
        .join("")}
    </div>
    <label>t = <output></output>
      <input type="range" min="0" max="36" step="0.1" value="0"></label>
    <div class="plots">
      <figure>
        <svg role="img" aria-label="Eight masses on a string between two walls" viewBox="-0.4 -3.2 ${N + 1.8} 6.4">
          <line class="axis" x1="0" y1="-3" x2="0" y2="3"/>
          <line class="axis" x1="${N + 1}" y1="-3" x2="${N + 1}" y2="3"/>
          <line class="axis" x1="0" y1="0" x2="${N + 1}" y2="0"/>
          <path class="exact upper"/><path class="exact lower"/>
          <path class="warm"/><path class="cool"/>
          <path class="curve"/>
          ${positions
            .slice(1, -1)
            .map(() => `<circle class="dot" r="0.2"/>`)
            .join("")}
        </svg>
        <figcaption>Each dot is a mass; the walls hold the ends still</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button");
  const masses = root.querySelectorAll("circle");
  let mode = "1";

  function draw() {
    const t = Number(slider.value);
    const terms = MODES[mode];
    const ys = displacement(terms, t);
    root.querySelector(".curve").setAttribute("d", path(ys));
    masses.forEach((mass, i) => {
      mass.setAttribute("cx", positions[i + 1]);
      mass.setAttribute("cy", -ys[i + 1]);
    });
    const single = terms.length === 1;
    const envelope = positions.map((j) => AMPLITUDE * shape(terms[0].k, j));
    root
      .querySelector(".upper")
      .setAttribute("d", single ? path(envelope) : "");
    root
      .querySelector(".lower")
      .setAttribute("d", single ? path(envelope.map((y) => -y)) : "");
    for (const part of ["warm", "cool"]) {
      const term = terms.find((candidate) => candidate.part === part);
      root
        .querySelector(`path.${part}`)
        .setAttribute("d", term ? path(displacement([term], t)) : "");
    }
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode)),
    );
    root.querySelector("output").textContent = t.toFixed(1);
    root.querySelector(".readout").innerHTML = single
      ? `ω = 2 sin(${terms[0].k}π/18) = ${omega(terms[0].k).toFixed(3)}. ` +
        `The shape stays put and only its size swings: ${((omega(terms[0].k) * t) / (2 * Math.PI)).toFixed(2)} oscillations so far.`
      : `<b class="warm">mode 1</b> ω = ${omega(1).toFixed(3)}, <b class="cool">mode 3</b> ω = ${omega(3).toFixed(3)}. ` +
        `Mode 3 swings ${(omega(3) / omega(1)).toFixed(2)} times per swing of mode 1, so their sum never holds one shape.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      mode = button.dataset.mode;
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
