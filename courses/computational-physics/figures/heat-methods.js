const N = 21;
const STEPS = 60;

function spike() {
  const temps = Array.from({ length: N }, () => 0);
  temps[(N - 1) / 2] = 100;
  return temps;
}

function ftcs(temps, eta) {
  const next = temps.slice();
  for (let i = 1; i < N - 1; i++)
    next[i] = temps[i] + eta * (temps[i + 1] + temps[i - 1] - 2 * temps[i]);
  return next;
}

function crankNicolson(temps, eta) {
  const rhs = temps.map((t, i) =>
    i === 0 || i === N - 1
      ? t
      : (1 - eta) * t + (eta / 2) * (temps[i + 1] + temps[i - 1]),
  );
  const upper = Array.from({ length: N }, () => 0);
  const solved = Array.from({ length: N }, () => 0);
  solved[0] = rhs[0];
  for (let i = 1; i < N - 1; i++) {
    const pivot = 1 + eta + (eta / 2) * upper[i - 1];
    upper[i] = -eta / 2 / pivot;
    solved[i] = (rhs[i] + (eta / 2) * solved[i - 1]) / pivot;
  }
  solved[N - 1] = rhs[N - 1];
  for (let i = N - 2; i > 0; i--) solved[i] -= upper[i] * solved[i + 1];
  return solved;
}

function run(step, eta, count) {
  let temps = spike();
  for (let k = 0; k < count; k++) temps = step(temps, eta);
  return temps;
}

function big(temps) {
  return Math.max(...temps.map(Math.abs));
}

function path(temps) {
  const clamped = temps.map((t) => Math.max(-150, Math.min(150, t)));
  return `M${clamped.map((t, i) => [i, -t]).join(" ")}`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Steps = <output class="steps"></output>
      <input class="steps" type="range" min="0" max="${STEPS}" step="1" value="10"></label>
    <label>Eta = <output class="eta"></output>
      <input class="eta" type="range" min="0.05" max="0.7" step="0.05" value="0.4"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -160 ${N - 1} 320" preserveAspectRatio="none" role="img" aria-label="Rod temperature from two methods">
          <path class="axis" d="M0 0H${N - 1}"/>
          <path class="warm"/><path class="cool"/>
        </svg>
        <figcaption>Rod temperature after the steps. A spike of 100 starts in the middle and both ends stay at 0. Forward step in orange, Crank-Nicolson in blue.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const steps = root.querySelector("input.steps");
  const eta = root.querySelector("input.eta");

  function draw() {
    const k = Number(steps.value);
    const e = Number(eta.value);
    const explicit = run(ftcs, e, k);
    const implicit = run(crankNicolson, e, k);
    root.querySelector(".warm").setAttribute("d", path(explicit));
    root.querySelector(".cool").setAttribute("d", path(implicit));
    root.querySelector("output.steps").textContent = String(k);
    root.querySelector("output.eta").textContent = e.toFixed(2);
    const verdict = e > 0.5 ? "unstable above 0.5" : "stable";
    root.querySelector(".readout").innerHTML =
      `Largest size, forward step <b class="warm">${big(explicit).toPrecision(3)}</b> (${verdict}), Crank-Nicolson <b class="cool">${big(implicit).toPrecision(3)}</b>`;
  }
  steps.addEventListener("input", draw);
  eta.addEventListener("input", draw);
  draw();
}
