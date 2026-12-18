const X_MAX = 40;
const T_MAX = 16;
const SIGMA0 = 1;
const HEIGHT = 0.45;

function sigma(t) {
  return SIGMA0 * Math.sqrt(1 + (t / (2 * SIGMA0 * SIGMA0)) ** 2);
}

function density(x, t) {
  const s = sigma(t);
  return Math.exp(-(x * x) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
}

function path(fn, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const x = -X_MAX / 2 + (X_MAX * i) / steps;
    pts.push(`${x.toFixed(3)} ${(-fn(x)).toFixed(4)}`);
  }
  return `M${pts.join(" ")}`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Time t = <output class="t"></output>
      <input class="t" type="range" min="0" max="${T_MAX}" step="0.1" value="0"></label>
    <div class="plots">
      <figure>
        <svg viewBox="${-X_MAX / 2} ${-HEIGHT} ${X_MAX} ${HEIGHT + 0.02}" preserveAspectRatio="none" role="img" aria-label="Probability density of a free Gaussian packet">
          <path class="axis" d="M${-X_MAX / 2} 0H${X_MAX / 2}"/>
          <path class="warm" style="fill-opacity: 0.2"/>
          <path class="cool initial"/>
        </svg>
        <figcaption>The probability density at time t in orange, and at t = 0 in blue. The area under both is 1.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input.t");
  root.querySelector(".initial").setAttribute(
    "d",
    path((x) => density(x, 0), 200),
  );

  function draw() {
    const t = Number(slider.value);
    root.querySelector(".warm").setAttribute(
      "d",
      path((x) => density(x, t), 200),
    );
    root.querySelector("output.t").textContent = t.toFixed(1);
    root.querySelector(".readout").innerHTML =
      `Width <b class="warm">${sigma(t).toFixed(3)}</b>, peak <b class="cool">${density(0, t).toFixed(3)}</b>`;
  }
  slider.addEventListener("input", draw);
  draw();
}
