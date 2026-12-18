export default function mount(root) {
  const STEPS = 60;
  root.innerHTML = `
    <label>μ = <output></output>
      <input type="range" min="2.5" max="4" step="0.01" value="2.8"></label>
    <div class="plots">
      <figure>
        <svg viewBox="-0.05 -0.05 1.1 1.1" role="img" aria-label="Cobweb of the logistic map">
          <path class="axis" d="M0 1H1M0 0V1"/>
          <path class="exact" d="M0 1L1 0"/>
          <path class="curve"/><path class="leapfrog"/>
        </svg>
        <figcaption>The curve is the map. The dashed line is x<sub>next</sub> = x. The path is the orbit.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 -0.05 ${STEPS} 1.1" preserveAspectRatio="none" role="img" aria-label="Population over steps">
          <path class="axis" d="M0 1H${STEPS}"/><path class="warm"/>
        </svg>
        <figcaption>x over ${STEPS} steps, from x = 0.2.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");

  function draw() {
    const mu = Number(slider.value);
    const map = (x) => mu * x * (1 - x);
    const curve = [];
    for (let i = 0; i <= 100; i++) curve.push([i / 100, 1 - map(i / 100)]);
    let x = 0.2;
    const web = [[x, 1]];
    const series = [[0, 1 - x]];
    for (let n = 1; n <= STEPS; n++) {
      const next = map(x);
      web.push([x, 1 - next], [next, 1 - next]);
      series.push([n, 1 - next]);
      x = next;
    }
    root.querySelector(".curve").setAttribute("d", `M${curve.join(" ")}`);
    root.querySelector(".leapfrog").setAttribute("d", `M${web.join(" ")}`);
    root.querySelector(".warm").setAttribute("d", `M${series.join(" ")}`);
    root.querySelector("output").textContent = mu.toFixed(2);
    root.querySelector(".readout").innerHTML =
      `After ${STEPS} steps x = <b class="warm">${x.toFixed(4)}</b>`;
  }
  slider.addEventListener("input", draw);
  draw();
}
