const f = (x) => 1 / (1 + 25 * x * x);
const equispaced = (n) =>
  Array.from({ length: n }, (_, i) => -1 + (2 * i) / (n - 1));
const chebyshev = (n) =>
  Array.from({ length: n }, (_, i) =>
    Math.cos(((2 * i + 1) * Math.PI) / (2 * n)),
  );

const lagrange = (xs, x) =>
  xs.reduce(
    (sum, xi, i) =>
      sum +
      xs.reduce(
        (term, xj, j) => (j === i ? term : (term * (x - xj)) / (xi - xj)),
        f(xi),
      ),
    0,
  );

const GRID = Array.from({ length: 401 }, (_, k) => -1 + k / 200);
const worst = (xs) =>
  Math.max(...GRID.map((x) => Math.abs(lagrange(xs, x) - f(x))));

export default function mount(root) {
  const W = 400;
  const H = 280;
  const Y0 = -0.5;
  const Y1 = 1.5;
  const sx = (x) => 16 + ((x + 1) / 2) * (W - 32);
  const sy = (y) =>
    H -
    12 -
    ((Math.min(Math.max(y, Y0 - 0.1), Y1 + 0.1) - Y0) / (Y1 - Y0)) * (H - 24);
  const line = (g) => `M${GRID.map((x) => `${sx(x)} ${sy(g(x))}`)}`;
  const dots = (xs, tone) =>
    xs
      .map(
        (x) =>
          `<circle class="dot ${tone}" r="3.5" cx="${sx(x)}" cy="${sy(f(x))}"/>`,
      )
      .join("");

  root.innerHTML = `
    <label>Points n = <output></output>
      <input type="range" min="3" max="21" step="1" value="11"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Runge's function and two interpolants: one through equally spaced points, one through Chebyshev points">
          <path class="axis" d="M0 ${sy(0)}H${W}"/>
          <path class="exact"/>
          <path class="warm"/>
          <path class="cool"/>
          <g class="nodes"></g>
        </svg>
        <figcaption>The dashed curve is 1 / (1 + 25x²) on [−1, 1]. Orange passes through equally spaced points, blue through Chebyshev points.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  root.querySelector(".exact").setAttribute("d", line(f));
  const slider = root.querySelector("input");
  function draw() {
    const n = Number(slider.value);
    const even = equispaced(n);
    const packed = chebyshev(n);
    root.querySelector("path.warm").setAttribute(
      "d",
      line((x) => lagrange(even, x)),
    );
    root.querySelector("path.cool").setAttribute(
      "d",
      line((x) => lagrange(packed, x)),
    );
    root.querySelector(".nodes").innerHTML =
      dots(even, "warm") + dots(packed, "cool");
    root.querySelector("output").textContent = n;
    root.querySelector(".readout").innerHTML =
      `Largest error: <b class="warm">equally spaced</b> ${worst(even).toExponential(1)}, ` +
      `<b class="cool">Chebyshev</b> ${worst(packed).toExponential(1)}.`;
  }
  slider.addEventListener("input", draw);
  draw();
}
