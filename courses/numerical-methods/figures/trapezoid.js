const f = (x) => Math.sin(x) + Math.sin(3 * x) / 3;
const EXACT = 2 + 2 / 9;

export default function mount(root) {
  const W = 400;
  const H = 280;
  const A = 0;
  const B = Math.PI;
  const sx = (x) => 12 + ((x - A) / (B - A)) * (W - 24);
  const sy = (y) => H - 16 - (y / 1.2) * (H - 32);

  root.innerHTML = `
    <label>Slices n = <output></output>
      <input type="range" min="1" max="16" step="1" value="3"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Trapezoids under a curve">
          <path class="axis" d="M0 ${sy(0)}H${W}"/>
          <path class="area"/>
          <path class="curve"/>
        </svg>
        <figcaption>The curve y = sin x + sin 3x / 3 on [0, π] and the trapezoids that estimate the area under it.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const curve = [];
  for (let x = A; x <= B + 1e-9; x += (B - A) / 200)
    curve.push([sx(x), sy(f(x))]);
  root.querySelector(".curve").setAttribute("d", `M${curve.join(" ")}`);

  const slider = root.querySelector("input");
  function draw() {
    const n = Number(slider.value);
    const h = (B - A) / n;
    const xs = Array.from({ length: n + 1 }, (_, i) => A + i * h);
    const top = xs.map((x) => `${sx(x)} ${sy(f(x))}`).join("L");
    const walls = xs.map((x) => `M${sx(x)} ${sy(0)}V${sy(f(x))}`).join("");
    root
      .querySelector(".area")
      .setAttribute(
        "d",
        `M${sx(A)} ${sy(0)}L${top}L${sx(B)} ${sy(0)}Z${walls}`,
      );
    const total =
      h *
      xs.reduce((sum, x, i) => sum + (i === 0 || i === n ? f(x) / 2 : f(x)), 0);
    root.querySelector("output").textContent = n;
    root.querySelector(".readout").innerHTML =
      `<b class="cool">Trapezoids</b> ${total.toFixed(6)}. ` +
      `Exact ${EXACT.toFixed(6)}. Error ${Math.abs(total - EXACT).toExponential(1)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
