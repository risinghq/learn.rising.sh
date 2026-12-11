// A pendulum with g = L = 1 released at rest, at the amplitude the slider
// chooses, against the small-angle solution cos(t). Leapfrog, dt = 0.01.
(() => {
  const END = 25;
  const DT = 0.01;
  const root = document.getElementById("figure-pendulo");
  root.innerHTML = `
    <label>θ₀ = <output></output>
      <input type="range" min="5" max="175" step="5" value="30"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -1.1 ${END} 2.2" preserveAspectRatio="none" role="img" aria-label="Ángulo en el tiempo">
          <path class="axis" d="M0 0H${END}"/><path class="exact"/><path class="leapfrog"/>
        </svg>
        <figcaption>θ/θ₀ en el tiempo de 0 a ${END}. A trazos, cos(t).</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  function draw() {
    const degrees = Number(slider.value);
    const theta0 = (degrees * Math.PI) / 180;
    let [theta, omega, period] = [theta0, 0, 0];
    const real = [[0, -1]];
    const small = [[0, -1]];
    for (let n = 1; n <= END / DT; n++) {
      omega -= 0.5 * DT * Math.sin(theta);
      const next = theta + DT * omega;
      omega -= 0.5 * DT * Math.sin(next);
      // The first crossing of the vertical is a quarter of the period.
      if (!period && next <= 0)
        period = 4 * (n - 1 + theta / (theta - next)) * DT;
      theta = next;
      // The y axis points down.
      real.push([n * DT, -theta / theta0]);
      small.push([n * DT, -Math.cos(n * DT)]);
    }
    root.querySelector(".leapfrog").setAttribute("d", `M${real.join(" ")}`);
    root.querySelector(".exact").setAttribute("d", `M${small.join(" ")}`);
    root.querySelector("output").textContent = `${degrees}°`;
    root.querySelector(".readout").innerHTML =
      `Periodo: <b class="leapfrog">${period.toFixed(2)}</b>, ` +
      `${(period / (2 * Math.PI)).toFixed(3)} veces 2π`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
