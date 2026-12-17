const EXACT = 2 / 3;

function adaptive(f, start, end, limit) {
  const points = [start, (start + end) / 2, end];
  const sample = (x) => {
    points.push(x);
    return f(x);
  };
  const refine = (a, b, fa, fm, fb, whole, tol, depth) => {
    const m = (a + b) / 2;
    const flm = sample((a + m) / 2);
    const frm = sample((m + b) / 2);
    const left = ((m - a) / 6) * (fa + 4 * flm + fm);
    const right = ((b - m) / 6) * (fm + 4 * frm + fb);
    const change = left + right - whole;
    if (depth === 0 || Math.abs(change) <= 15 * tol)
      return left + right + change / 15;
    return (
      refine(a, m, fa, flm, fm, left, tol / 2, depth - 1) +
      refine(m, b, fm, frm, fb, right, tol / 2, depth - 1)
    );
  };
  const [fa, fm, fb] = [f(start), f((start + end) / 2), f(end)];
  const whole = ((end - start) / 6) * (fa + 4 * fm + fb);
  const value = refine(start, end, fa, fm, fb, whole, limit, 50);
  return { value, points };
}

function simpson(f, a, b, n) {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
  return (h / 3) * sum;
}

export default function mount(root) {
  const W = 400;
  const H = 280;
  const sx = (x) => 12 + x * (W - 24);
  const sy = (y) => H - 40 - y * (H - 64);

  root.innerHTML = `
    <label>Tolerance = <output></output>
      <input type="range" min="-10" max="-2" step="1" value="-4"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Points adaptive Simpson samples on the square root curve">
          <path class="axis" d="M0 ${sy(0)}H${W}"/>
          <path class="curve"/>
          <path class="warm"/>
        </svg>
        <figcaption>The curve y = √x on [0, 1]. Each orange tick below the axis is one call to f. The ticks crowd at 0, where the curve turns vertical.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const curve = [];
  for (let i = 0; i <= 400; i++) curve.push([sx((i / 400) ** 2), sy(i / 400)]);
  root.querySelector(".curve").setAttribute("d", `M${curve.join(" ")}`);

  const slider = root.querySelector("input");
  function draw() {
    const tol = 10 ** Number(slider.value);
    const { value, points } = adaptive(Math.sqrt, 0, 1, tol);
    root
      .querySelector("path.warm")
      .setAttribute(
        "d",
        points.map((x) => `M${sx(x)} ${sy(0) + 6}v14`).join(""),
      );
    const n = points.length - 1 + ((points.length - 1) % 2);
    const uniform = Math.abs(simpson(Math.sqrt, 0, 1, n) - EXACT);
    root.querySelector("output").textContent = tol.toExponential(0);
    root.querySelector(".readout").innerHTML =
      `<b class="warm">Adaptive</b> ${points.length} calls, error ${Math.abs(value - EXACT).toExponential(1)}. ` +
      `<b class="cool">Uniform Simpson</b> with as many calls, error ${uniform.toExponential(1)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
