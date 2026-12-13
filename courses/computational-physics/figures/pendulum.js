(() => {
  const END = 25;
  const DT = 0.01;
  const root = document.getElementById("figure-pendulum");
  root.innerHTML = `
    <label>θ₀ = <output></output>
      <input type="range" min="5" max="175" step="5" value="30"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -1.1 ${END} 2.2" preserveAspectRatio="none" role="img" aria-label="Angle over time">
          <path class="axis" d="M0 0H${END}"/><path class="exact"/><path class="leapfrog"/>
        </svg>
        <figcaption>θ/θ₀ over time from 0 to ${END}. Dashed, cos(t).</figcaption>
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
      if (!period && next <= 0)
        period = 4 * (n - 1 + theta / (theta - next)) * DT;
      theta = next;
      real.push([n * DT, -theta / theta0]);
      small.push([n * DT, -Math.cos(n * DT)]);
    }
    root.querySelector(".leapfrog").setAttribute("d", `M${real.join(" ")}`);
    root.querySelector(".exact").setAttribute("d", `M${small.join(" ")}`);
    root.querySelector("output").textContent = `${degrees}°`;
    root.querySelector(".readout").innerHTML =
      `Period: <b class="leapfrog">${period.toFixed(2)}</b>, ` +
      `${(period / (2 * Math.PI)).toFixed(3)} times 2π`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
