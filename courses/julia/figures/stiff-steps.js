const LAMBDA = 50;
const END = 1;
const TOP = 1.3;

const METHODS = {
  euler: { label: "Euler", factor: (z) => 1 - z },
  backward: { label: "backward Euler", factor: (z) => 1 / (1 + z) },
};

function trajectory(factor, dt) {
  const steps = Math.round(END / dt);
  const points = [[0, 1]];
  let y = 1;
  for (let n = 1; n <= steps; n++) {
    y *= factor(LAMBDA * dt);
    points.push([n * dt, y]);
  }
  return points;
}

const clamp = (y) => Math.max(-3 * TOP, Math.min(3 * TOP, y));
const line = (points) =>
  `M${points.map(([t, y]) => `${t},${-clamp(y)}`).join(" ")}`;

function exactPath() {
  const points = Array.from({ length: 201 }, (_, i) => {
    const t = (i / 200) * END;
    return [t, Math.exp(-LAMBDA * t)];
  });
  return line(points);
}

function last(points) {
  return points.at(-1)[1].toExponential(1);
}

function verdict(z) {
  const growth = Math.abs(1 - z);
  if (growth < 1 && 1 - z >= 0)
    return "Euler shrinks y each step and never changes its sign.";
  if (growth < 1)
    return `Euler flips the sign each step but still shrinks it by ${growth.toFixed(2)}.`;
  if (growth === 1)
    return "Euler multiplies by exactly −1, so the error never decays.";
  return `Euler multiplies the error by ${growth.toFixed(2)} each step, and it grows.`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Δt = <output></output>
      <input type="range" min="0.005" max="0.08" step="0.005" value="0.03"></label>
    <div class="plots">
      <figure>
        <svg viewBox="-0.02 ${-TOP} ${END + 0.04} ${2 * TOP}" preserveAspectRatio="none" role="img"
          aria-label="Solutions of y' = −50y from t = 0 to 1">
          <path class="axis" d="M0 0H${END}M0 ${-TOP}V${TOP}"/>
          <path class="exact"/>
          <path class="euler"/><path class="leapfrog"/>
        </svg>
        <figcaption>y from −1.3 to 1.3, over t from 0 to ${END}</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  root.querySelector(".exact").setAttribute("d", exactPath());

  function draw() {
    const dt = Number(slider.value);
    const z = LAMBDA * dt;
    const euler = trajectory(METHODS.euler.factor, dt);
    const backward = trajectory(METHODS.backward.factor, dt);
    root.querySelector(".euler").setAttribute("d", line(euler));
    root.querySelector(".leapfrog").setAttribute("d", line(backward));
    root.querySelector("output").textContent = dt.toFixed(3);
    root.querySelector(".readout").innerHTML =
      `λ·Δt = ${z.toFixed(2)}. ${verdict(z)} ` +
      `At t = 1: <b class="euler">Euler ${last(euler)}</b>, ` +
      `<b class="leapfrog">backward Euler ${last(backward)}</b>.`;
  }
  slider.addEventListener("input", draw);
  draw();
}
