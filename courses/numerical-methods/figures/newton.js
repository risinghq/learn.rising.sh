const f = (x) => x ** 3 - 2 * x + 2;
const df = (x) => 3 * x ** 2 - 2;

export default function mount(root) {
  const W = 400;
  const H = 280;
  const X0 = -2.6;
  const X1 = 2.2;
  const Y0 = -6;
  const Y1 = 10;
  const sx = (x) => ((x - X0) / (X1 - X0)) * W;
  const sy = (y) => H - ((y - Y0) / (Y1 - Y0)) * H;
  const ROOT = -1.7692923542386314;

  root.innerHTML = `
    <label>Start x₀ = <output></output>
      <input type="range" min="-2.4" max="2" step="0.05" value="-2"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Newton steps on x cubed minus 2x plus 2">
          <clipPath id="newton-frame"><rect width="${W}" height="${H}"/></clipPath>
          <path class="axis" d="M0 ${sy(0)}H${W}M${sx(0)} 0V${H}"/>
          <path class="curve"/>
          <g clip-path="url(#newton-frame)"><path class="warm"/></g>
          <circle class="dot cool" r="4" cx="${sx(ROOT)}" cy="${sy(0)}"/>
        </svg>
        <figcaption>The curve y = x³ − 2x + 2 and six Newton steps. The dot marks its one real root.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const curve = [];
  for (let x = X0; x <= X1; x += 0.02) curve.push([sx(x), sy(f(x))]);
  root.querySelector(".curve").setAttribute("d", `M${curve.join(" ")}`);

  const slider = root.querySelector("input");
  function draw() {
    let x = Number(slider.value);
    const guesses = [x];
    const zigzag = [[sx(x), sy(0)]];
    for (let n = 0; n < 6 && Number.isFinite(x) && Math.abs(x) < 1e6; n++) {
      zigzag.push([sx(x), sy(f(x))]);
      x -= f(x) / df(x);
      zigzag.push([sx(x), sy(0)]);
      guesses.push(x);
    }
    root.querySelector("path.warm").setAttribute("d", `M${zigzag.join(" ")}`);
    root.querySelector("output").textContent = guesses[0].toFixed(2);
    const shown = guesses.map((g) =>
      Number.isFinite(g) && Math.abs(g) < 1e6 ? g.toFixed(4) : "far away",
    );
    root.querySelector(".readout").innerHTML =
      `<b class="warm">Guesses</b> ${shown.join(" → ")}. ` +
      `<b class="cool">Root</b> ${ROOT.toFixed(4)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
