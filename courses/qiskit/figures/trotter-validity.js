// Error of the Trotter magnetization against the exact one for a 4-spin Ising
// chain (J = 1, h = 0.5) from |0000>, and the first time it passes a tolerance.
const N = 4;
const DIM = 1 << N;
const J = 1;
const FIELD = 0.5;
const T_END = 10;
const SUBSTEPS = 64;
const Y_MAX = 0.2;
const LEFT = 52;
const RIGHT = 380;
const TOP = 20;
const BOTTOM = 232;

const x = (t) => LEFT + ((RIGHT - LEFT) * t) / T_END;
const y = (e) => BOTTOM - ((BOTTOM - TOP) * Math.min(e, Y_MAX)) / Y_MAX;

function step(re, im, dt) {
  for (let i = 0; i < N - 1; i++) {
    for (let s = 0; s < DIM; s++) {
      const sign = ((s >> i) & 1) === ((s >> (i + 1)) & 1) ? 1 : -1;
      const c = Math.cos(J * dt * sign);
      const w = Math.sin(J * dt * sign);
      const ar = re[s];
      const ai = im[s];
      re[s] = ar * c + ai * w;
      im[s] = ai * c - ar * w;
    }
  }
  const c = Math.cos(FIELD * dt);
  const w = Math.sin(FIELD * dt);
  for (let i = 0; i < N; i++) {
    for (let s = 0; s < DIM; s++) {
      if ((s >> i) & 1) continue;
      const t = s | (1 << i);
      const ar = re[s];
      const ai = im[s];
      const br = re[t];
      const bi = im[t];
      re[s] = c * ar + w * bi;
      im[s] = c * ai - w * br;
      re[t] = c * br + w * ai;
      im[t] = c * bi - w * ar;
    }
  }
}

function magnetization(re, im) {
  let total = 0;
  for (let s = 0; s < DIM; s++) {
    const p = re[s] * re[s] + im[s] * im[s];
    for (let i = 0; i < N; i++) total += p * (1 - 2 * ((s >> i) & 1));
  }
  return total / N;
}

function curve(dt, steps, substeps) {
  const re = new Float64Array(DIM);
  const im = new Float64Array(DIM);
  re[0] = 1;
  const points = [magnetization(re, im)];
  for (let k = 0; k < steps; k++) {
    for (let s = 0; s < substeps; s++) step(re, im, dt / substeps);
    points.push(magnetization(re, im));
  }
  return points;
}

function errors(dt) {
  const steps = Math.floor(T_END / dt + 1e-9);
  const trotter = curve(dt, steps, 1);
  const exact = curve(dt, steps, SUBSTEPS);
  return trotter.map((v, k) => Math.abs(v - exact[k]));
}

export default function mount(root) {
  root.innerHTML = `
    <label>Step dt = <output name="dt"></output>
      <input name="dt" type="range" min="0.05" max="0.6" step="0.05" value="0.25"></label>
    <label>Tolerance = <output name="tol"></output>
      <input name="tol" type="range" min="0.005" max="0.12" step="0.005" value="0.02"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 400 260" role="img" aria-label="Trotter error over time against a tolerance line"></svg>
        <figcaption>|Trotter − exact| for the mean magnetization, up to t = ${T_END}</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const svg = root.querySelector("svg");
  const dtInput = root.querySelector('input[name="dt"]');
  const tolInput = root.querySelector('input[name="tol"]');

  function draw() {
    const dt = Number(dtInput.value);
    const tol = Number(tolInput.value);
    root.querySelector('output[name="dt"]').value = dt.toFixed(2);
    root.querySelector('output[name="tol"]').value = tol.toFixed(3);

    const error = errors(dt);
    const crossing = error.findIndex((e) => e > tol);
    const line = error
      .map(
        (e, k) => `${k ? "L" : "M"}${x(k * dt).toFixed(1)} ${y(e).toFixed(1)}`,
      )
      .join("");
    const marker =
      crossing < 0
        ? ""
        : `<line class="warm" x1="${x(crossing * dt)}" y1="${TOP}" x2="${x(crossing * dt)}" y2="${BOTTOM}"/>
           <text class="tick" x="${x(crossing * dt) + (crossing * dt > 7 ? -6 : 6)}" y="${TOP + 12}"
             text-anchor="${crossing * dt > 7 ? "end" : "start"}">t = ${(crossing * dt).toFixed(2)}</text>`;

    svg.innerHTML = `
      <path class="axis" d="M${LEFT} ${TOP}V${BOTTOM}H${RIGHT}"/>
      <text class="tick" x="${LEFT - 8}" y="${y(0) + 4}" text-anchor="end">0</text>
      <text class="tick" x="${LEFT - 8}" y="${y(Y_MAX) + 4}" text-anchor="end">${Y_MAX}</text>
      <text class="tick" x="${x(0)}" y="${BOTTOM + 18}" text-anchor="middle">0</text>
      <text class="tick" x="${x(T_END)}" y="${BOTTOM + 18}" text-anchor="end">t = ${T_END}</text>
      <line class="exact" x1="${LEFT}" y1="${y(tol)}" x2="${RIGHT}" y2="${y(tol)}"/>
      <path class="leapfrog" d="${line}"/>
      ${marker}`;

    const largest = Math.max(...error);
    root.querySelector(".readout").textContent =
      crossing < 0
        ? `${error.length - 1} steps, largest error ${largest.toFixed(4)}: the curve stays within ${tol.toFixed(3)} up to t = ${((error.length - 1) * dt).toFixed(2)}.`
        : `${error.length - 1} steps, largest error ${largest.toFixed(4)}: valid until t = ${(crossing * dt).toFixed(2)}, step ${crossing}.`;
  }

  dtInput.addEventListener("input", draw);
  tolInput.addEventListener("input", draw);
  draw();
}
