// Euler and leapfrog on the oscillator a = -x, from x = 1, v = 0 up to t = 20,
// at the time step the slider chooses.
(() => {
  const END = 20;
  const root = document.getElementById("figure-paso");
  root.innerHTML = `
    <label>Δt = <output></output>
      <input type="range" min="0.02" max="0.3" step="0.01" value="0.1"></label>
    <div class="plots">
      <figure>
        <svg viewBox="-3 -3 6 6" role="img" aria-label="Plano posición y velocidad">
          <path class="axis" d="M-3 0H3M0-3V3"/><circle class="exact" r="1"/>
          <path class="euler"/><path class="leapfrog"/>
        </svg>
        <figcaption>Posición (horizontal) y velocidad (vertical)</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${END} 4" preserveAspectRatio="none" role="img" aria-label="Energía en el tiempo">
          <path class="exact" d="M0 3.5H${END}"/><path class="euler"/><path class="leapfrog"/>
        </svg>
        <figcaption>Energía de 0 a 4, en el tiempo de 0 a ${END}</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const step = {
    euler: (x, v, dt) => [x + dt * v, v - dt * x],
    leapfrog(x, v, dt) {
      v -= 0.5 * dt * x;
      x += dt * v;
      return [x, v - 0.5 * dt * x];
    },
  };
  const slider = root.querySelector("input");
  function draw() {
    const dt = Number(slider.value);
    const [plane, energy] = root.querySelectorAll("svg");
    const final = {};
    for (const [name, advance] of Object.entries(step)) {
      let [x, v] = [1, 0];
      const states = [[x, v]];
      const energies = [[0, 3.5]];
      const steps = Math.round(END / dt);
      for (let n = 1; n <= steps; n++) {
        [x, v] = advance(x, v, dt);
        states.push([x, -v]);
        final[name] = 0.5 * (x * x + v * v);
        // The energy plot's y axis points down, from 4 at the top.
        energies.push([(n * END) / steps, 4 - final[name]]);
      }
      // "x,v x,v ..." after one M is a line through every point.
      plane.querySelector(`.${name}`).setAttribute("d", `M${states.join(" ")}`);
      energy
        .querySelector(`.${name}`)
        .setAttribute("d", `M${energies.join(" ")}`);
    }
    root.querySelector("output").textContent = dt.toFixed(2);
    root.querySelector(".readout").innerHTML =
      `Energía en t = ${END}: <b class="euler">Euler ${final.euler.toFixed(3)}</b>, ` +
      `<b class="leapfrog">leapfrog ${final.leapfrog.toFixed(3)}</b>, exacta 0.500`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
