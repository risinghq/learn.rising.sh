const POINTS = 41;
const STEPS = 80;

function wave(prev, cur, courant) {
  const c2 = courant * courant;
  const next = cur.slice();
  for (let i = 1; i < POINTS - 1; i++)
    next[i] =
      2 * cur[i] - prev[i] + c2 * (cur[i + 1] - 2 * cur[i] + cur[i - 1]);
  return next;
}

function pluck(count, courant) {
  const mid = (POINTS - 1) / 2;
  const start = Array.from(
    { length: POINTS },
    (_, i) => Math.min(i, POINTS - 1 - i) / mid,
  );
  if (count === 0) return start;
  const c2 = courant * courant;
  const first = start.slice();
  for (let i = 1; i < POINTS - 1; i++)
    first[i] =
      start[i] + (c2 / 2) * (start[i + 1] - 2 * start[i] + start[i - 1]);
  let prev = start;
  let cur = first;
  for (let k = 1; k < count; k++) [prev, cur] = [cur, wave(prev, cur, courant)];
  return cur;
}

function toPath(u) {
  return `M${u.map((v, i) => [i, -Math.max(-1.6, Math.min(1.6, v))]).join(" ")}`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Courant number = <output class="courant"></output>
      <input class="courant" type="range" min="0.2" max="1.2" step="0.05" value="1"></label>
    <label>Steps = <output class="steps"></output>
      <input class="steps" type="range" min="0" max="${STEPS}" step="1" value="10"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -1.6 ${POINTS - 1} 3.2" preserveAspectRatio="none" role="img" aria-label="Shape of the string">
          <path class="axis" d="M0 0H${POINTS - 1}"/>
          <path class="exact"/><path class="cool"/>
        </svg>
        <figcaption>The string after the steps (solid) and as it started (dashed). Both ends are fixed.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const courant = root.querySelector("input.courant");
  const steps = root.querySelector("input.steps");
  root.querySelector(".exact").setAttribute("d", toPath(pluck(0, 1)));

  function draw() {
    const c = Number(courant.value);
    const k = Number(steps.value);
    const u = pluck(k, c);
    root.querySelector(".cool").setAttribute("d", toPath(u));
    root.querySelector("output.courant").textContent = c.toFixed(2);
    root.querySelector("output.steps").textContent = String(k);
    const big = Math.max(...u.map(Math.abs));
    const verdict = c > 1 ? "above 1, unstable" : "at most 1, stable";
    root.querySelector(".readout").innerHTML =
      `Largest displacement <b class="cool">${big < 1e4 ? big.toFixed(2) : big.toExponential(1)}</b> (Courant number ${verdict})`;
  }
  courant.addEventListener("input", draw);
  steps.addEventListener("input", draw);
  draw();
}
