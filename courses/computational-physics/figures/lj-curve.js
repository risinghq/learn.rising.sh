const R_MIN = 0.85;
const R_MAX = 3;
const E_TOP = 3;
const E_BOTTOM = -1.4;
const POINTS = 120;

function potential(r) {
  const inv6 = r ** -6;
  return 4 * (inv6 * inv6 - inv6);
}

function force(r) {
  const inv6 = r ** -6;
  return (24 * (2 * inv6 * inv6 - inv6)) / r;
}

function curve(fn, scale) {
  const pts = [];
  for (let i = 0; i <= POINTS; i++) {
    const r = R_MIN + ((R_MAX - R_MIN) * i) / POINTS;
    const y = Math.max(E_BOTTOM, Math.min(E_TOP, fn(r) * scale));
    pts.push(`${r.toFixed(3)} ${(-y).toFixed(3)}`);
  }
  return `M${pts.join(" ")}`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Separation r = <output class="r"></output>
      <input class="r" type="range" min="${R_MIN}" max="${R_MAX}" step="0.01" value="1.5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="${R_MIN} ${-E_TOP} ${R_MAX - R_MIN} ${E_TOP - E_BOTTOM}" preserveAspectRatio="none" role="img" aria-label="Lennard-Jones energy and force against separation">
          <path class="axis" d="M${R_MIN} 0H${R_MAX}"/>
          <path class="warm"/><path class="cool"/>
          <path class="axis marker"/>
        </svg>
        <figcaption>Energy in blue and force in orange, both in reduced units, with the force shown at one tenth of its size. The vertical line marks the chosen separation.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input.r");
  root.querySelector(".cool").setAttribute("d", curve(potential, 1));
  root.querySelector(".warm").setAttribute("d", curve(force, 0.1));

  function draw() {
    const r = Number(slider.value);
    root
      .querySelector(".marker")
      .setAttribute("d", `M${r} ${-E_TOP}V${-E_BOTTOM}`);
    root.querySelector("output.r").textContent = r.toFixed(2);
    const f = force(r);
    const verdict = f > 0 ? "pushes apart" : "pulls together";
    root.querySelector(".readout").innerHTML =
      `Energy <b class="cool">${potential(r).toFixed(3)}</b>, force <b class="warm">${f.toFixed(3)}</b> (${verdict})`;
  }
  slider.addEventListener("input", draw);
  draw();
}
