const N = 20;
const SWEEPS = 100;

function plate() {
  const grid = Array.from({ length: N }, () =>
    Array.from({ length: N }, () => 0),
  );
  grid[0] = grid[0].map(() => 100);
  return grid;
}

function neighbours(g, i, j) {
  return (g[i + 1][j] + g[i - 1][j] + g[i][j + 1] + g[i][j - 1]) / 4;
}

function jacobi(g) {
  const old = g.map((row) => row.slice());
  let change = 0;
  for (let i = 1; i < N - 1; i++)
    for (let j = 1; j < N - 1; j++) {
      const next = neighbours(old, i, j);
      change = Math.max(change, Math.abs(next - g[i][j]));
      g[i][j] = next;
    }
  return change;
}

function sor(g, omega) {
  let change = 0;
  for (let i = 1; i < N - 1; i++)
    for (let j = 1; j < N - 1; j++) {
      const step = omega * (neighbours(g, i, j) - g[i][j]);
      g[i][j] += step;
      change = Math.max(change, Math.abs(step));
    }
  return change;
}

function history(sweep, count) {
  const g = plate();
  const changes = [];
  const centre = [g.map((row) => row[N / 2])];
  for (let k = 0; k < count; k++) {
    changes.push(sweep(g));
    centre.push(g.map((row) => row[N / 2]));
  }
  return { changes, centre };
}

function converged() {
  const g = plate();
  for (let k = 0; k < 2000; k++) if (sor(g, 1.8) < 1e-10) break;
  return g.map((row) => row[N / 2]);
}

function logPath(changes) {
  return `M${changes.map((c, k) => [k + 1, -Math.log10(Math.max(c, 1e-12))]).join(" ")}`;
}

function show(h) {
  const first = h.changes.findIndex((c) => c < 1e-4) + 1;
  return first > 0 ? String(first) : `over ${SWEEPS}`;
}

export default function mount(root) {
  const exact = converged();
  root.innerHTML = `
    <label>Sweeps = <output class="sweeps"></output>
      <input class="sweeps" type="range" min="0" max="${SWEEPS}" step="1" value="10"></label>
    <label>Omega = <output class="omega"></output>
      <input class="omega" type="range" min="1" max="1.95" step="0.05" value="1.8"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -105 ${N - 1} 110" preserveAspectRatio="none" role="img" aria-label="Potential down the middle of the plate">
          <path class="axis" d="M0 0H${N - 1}"/>
          <path class="exact"/><path class="cool"/>
        </svg>
        <figcaption>Potential down the middle, hot edge at the left. Solid is now, dashed is the final answer.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 -2 ${SWEEPS} 14" preserveAspectRatio="none" role="img" aria-label="Largest change per sweep for three methods">
          <path class="axis" d="M0 0H${SWEEPS}"/>
          <path class="warm"/><path class="curve"/><path class="cool"/>
        </svg>
        <figcaption>Size of the largest change per sweep, on a log scale. Lower is better: Jacobi, Gauss-Seidel, SOR.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  root
    .querySelector(".exact")
    .setAttribute("d", `M${exact.map((v, i) => [i, -v]).join(" ")}`);
  const sweeps = root.querySelector("input.sweeps");
  const omega = root.querySelector("input.omega");

  function draw() {
    const k = Number(sweeps.value);
    const w = Number(omega.value);
    const fast = history((g) => sor(g, w), SWEEPS);
    const slow = history(jacobi, SWEEPS);
    const seidel = history((g) => sor(g, 1), SWEEPS);
    const [profile, lines] = root.querySelectorAll("svg");
    profile
      .querySelector(".cool")
      .setAttribute("d", `M${fast.centre[k].map((v, i) => [i, -v]).join(" ")}`);
    lines.querySelector(".warm").setAttribute("d", logPath(slow.changes));
    lines.querySelector(".curve").setAttribute("d", logPath(seidel.changes));
    lines.querySelector(".cool").setAttribute("d", logPath(fast.changes));
    root.querySelector("output.sweeps").textContent = String(k);
    root.querySelector("output.omega").textContent = w.toFixed(2);
    root.querySelector(".readout").innerHTML =
      `Sweeps to change below 0.0001: Jacobi <b class="warm">${show(slow)}</b>, Gauss-Seidel ${show(seidel)}, SOR <b class="cool">${show(fast)}</b>`;
  }
  sweeps.addEventListener("input", draw);
  omega.addEventListener("input", draw);
  draw();
}
