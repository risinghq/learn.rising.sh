const E_MIN = 1;
const E_MAX = 45;
const POINTS = 160;
const LIMIT = 0.45;

function wave(E, x) {
  const k = Math.sqrt(E);
  return Math.sin(k * x) / k;
}

function path(fn, from, to, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const y = Math.max(-LIMIT, Math.min(LIMIT, fn(t)));
    pts.push(`${t.toFixed(4)} ${(-y).toFixed(4)}`);
  }
  return `M${pts.join(" ")}`;
}

function nearestLevel(E) {
  const n = Math.max(1, Math.round(Math.sqrt(E) / Math.PI));
  return (n * Math.PI) ** 2;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Energy E = <output class="e"></output>
      <input class="e" type="range" min="${E_MIN}" max="${E_MAX}" step="0.05" value="5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 ${-LIMIT} 1 ${2 * LIMIT}" preserveAspectRatio="none" role="img" aria-label="Wave function in a box for the chosen energy">
          <path class="axis" d="M0 0H1"/>
          <path class="warm"/>
        </svg>
        <figcaption>The wave started at the left wall with zero value. It reaches the right wall at x = 1 at the height of the end of the curve.</figcaption>
      </figure>
      <figure>
        <svg viewBox="${E_MIN} ${-LIMIT} ${E_MAX - E_MIN} ${2 * LIMIT}" preserveAspectRatio="none" role="img" aria-label="Mismatch at the right wall against energy">
          <path class="axis" d="M${E_MIN} 0H${E_MAX}"/>
          <path class="cool"/>
          <path class="axis marker"/>
        </svg>
        <figcaption>The value at the right wall against E. It crosses zero at the levels, where the vertical line is the chosen energy.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input.e");
  root.querySelector(".cool").setAttribute(
    "d",
    path((E) => wave(E, 1), E_MIN, E_MAX, 400),
  );

  function draw() {
    const E = Number(slider.value);
    root.querySelector(".warm").setAttribute(
      "d",
      path((x) => wave(E, x), 0, 1, POINTS),
    );
    root.querySelector(".marker").setAttribute("d", `M${E} ${-LIMIT}V${LIMIT}`);
    root.querySelector("output.e").textContent = E.toFixed(2);
    const level = nearestLevel(E);
    root.querySelector(".readout").innerHTML =
      `Value at the wall <b class="warm">${wave(E, 1).toFixed(3)}</b>, nearest level <b class="cool">${level.toFixed(3)}</b>`;
  }
  slider.addEventListener("input", draw);
  draw();
}
