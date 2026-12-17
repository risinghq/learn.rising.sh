const f = (x) => x ** 2 - 2;

export default function mount(root) {
  const W = 400;
  const H = 280;
  const X0 = -0.4;
  const X1 = 3.4;
  const Y0 = -3;
  const Y1 = 9;
  const sx = (x) => ((x - X0) / (X1 - X0)) * W;
  const sy = (y) => H - ((y - Y0) / (Y1 - Y0)) * H;
  const ROOT = Math.SQRT2;
  const SECOND = 3;

  root.innerHTML = `
    <label>First point x₀ = <output></output>
      <input type="range" min="0.2" max="2.8" step="0.05" value="0.5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Secant steps on x squared minus 2">
          <clipPath id="secant-frame"><rect width="${W}" height="${H}"/></clipPath>
          <path class="axis" d="M0 ${sy(0)}H${W}M${sx(0)} 0V${H}"/>
          <path class="curve"/>
          <g clip-path="url(#secant-frame)"><path class="warm"/></g>
          <circle class="dot warm" r="4"/>
          <circle class="dot warm" r="4" cx="${sx(SECOND)}" cy="${sy(f(SECOND))}"/>
          <circle class="dot cool" r="4" cx="${sx(ROOT)}" cy="${sy(0)}"/>
        </svg>
        <figcaption>The curve y = x² − 2 and five secant steps from x₀ and x₁ = 3. The blue dot marks the root √2.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const curve = [];
  for (let x = X0; x <= X1; x += 0.02) curve.push([sx(x), sy(f(x))]);
  root.querySelector(".curve").setAttribute("d", `M${curve.join(" ")}`);

  const slider = root.querySelector("input");
  const first = root.querySelector("circle.dot.warm");
  function draw() {
    let a = Number(slider.value);
    let b = SECOND;
    const guesses = [a, b];
    const lines = [];
    for (let n = 0; n < 5 && f(a) !== f(b); n++) {
      const c = b - (f(b) * (b - a)) / (f(b) - f(a));
      const ends = [
        [a, f(a)],
        [b, f(b)],
        [c, 0],
      ].toSorted((p, q) => p[0] - q[0]);
      const [left, right] = [ends[0], ends[2]];
      lines.push(
        `M${sx(left[0])} ${sy(left[1])}L${sx(right[0])} ${sy(right[1])}`,
        `M${sx(c)} ${sy(0)}V${sy(f(c))}`,
      );
      guesses.push(c);
      [a, b] = [b, c];
    }
    root.querySelector("path.warm").setAttribute("d", lines.join(""));
    first.setAttribute("cx", sx(guesses[0]));
    first.setAttribute("cy", sy(f(guesses[0])));
    root.querySelector("output").textContent = guesses[0].toFixed(2);
    root.querySelector(".readout").innerHTML =
      `<b class="warm">Guesses</b> ${guesses.map((g) => g.toFixed(4)).join(" → ")}. ` +
      `<b class="cool">Root</b> ${ROOT.toFixed(4)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
