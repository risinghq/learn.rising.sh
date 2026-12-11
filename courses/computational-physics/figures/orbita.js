// A planet with GM = 1 launched from (1, 0) perpendicular to the Sun, at the
// speed the slider chooses. Euler and leapfrog, dt = 0.01 up to t = 12.
(() => {
  const DT = 0.01;
  const STEPS = 1200;
  const root = document.getElementById("figure-orbita");
  root.innerHTML = `
    <label>v₀ = <output></output>
      <input type="range" min="0.7" max="1.2" step="0.05" value="0.8"></label>
    <div class="plots">
      <figure>
        <svg role="img" aria-label="Órbita del planeta alrededor del Sol">
          <circle class="axis" r="0.05"/><path class="euler"/><path class="leapfrog"/>
        </svg>
        <figcaption>El Sol está en el círculo pequeño</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const GM = 1;
  const pull = (x, y) => {
    const r3 = Math.hypot(x, y) ** 3;
    return [(-GM * x) / r3, (-GM * y) / r3];
  };
  const step = {
    euler(x, y, vx, vy) {
      const [ax, ay] = pull(x, y);
      return [x + DT * vx, y + DT * vy, vx + DT * ax, vy + DT * ay];
    },
    leapfrog(x, y, vx, vy) {
      let [ax, ay] = pull(x, y);
      vx += 0.5 * DT * ax;
      vy += 0.5 * DT * ay;
      x += DT * vx;
      y += DT * vy;
      [ax, ay] = pull(x, y);
      return [x, y, vx + 0.5 * DT * ax, vy + 0.5 * DT * ay];
    },
  };
  const slider = root.querySelector("input");
  function draw() {
    const v0 = Number(slider.value);
    const momentum = {};
    const drawn = [];
    for (const [name, advance] of Object.entries(step)) {
      let state = [1, 0, 0, v0];
      // The y axis points down.
      const points = [[1, 0]];
      for (let n = 0; n < STEPS; n++) {
        state = advance(...state);
        points.push([state[0], -state[1]]);
      }
      const [x, y, vx, vy] = state;
      momentum[name] = x * vy - y * vx;
      root.querySelector(`.${name}`).setAttribute("d", `M${points.join(" ")}`);
      drawn.push(...points);
    }
    // The view fits both orbits, with the Sun inside it.
    const xs = drawn.map(([x]) => x).concat(0);
    const ys = drawn.map(([, y]) => y).concat(0);
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top];
    root
      .querySelector("svg")
      .setAttribute(
        "viewBox",
        `${left - 0.1} ${top - 0.1} ${width + 0.2} ${height + 0.2}`,
      );
    root.querySelector("output").textContent = v0.toFixed(2);
    root.querySelector(".readout").innerHTML =
      `L en t = 12: <b class="euler">Euler ${momentum.euler.toFixed(3)}</b>, ` +
      `<b class="leapfrog">leapfrog ${momentum.leapfrog.toFixed(3)}</b>, exacto ${v0.toFixed(3)}`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
