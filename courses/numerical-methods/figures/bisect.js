const f = (x) => x * x - 2;

export default function mount(root) {
  const W = 400;
  const H = 260;
  const X0 = -0.1;
  const X1 = 2.1;
  const Y0 = -2.4;
  const Y1 = 2.6;
  const sx = (x) => ((x - X0) / (X1 - X0)) * W;
  const sy = (y) => H - ((y - Y0) / (Y1 - Y0)) * H;

  root.innerHTML = `
    <label>Steps: <output></output>
      <input type="range" min="0" max="10" step="1" value="0"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bisection on x squared minus 2">
          <rect class="area" y="0" height="${H}"/>
          <path class="axis" d="M0 ${sy(0)}H${W}M${sx(0)} 0V${H}"/>
          <path class="curve"/>
          <circle class="dot warm" r="4"/>
        </svg>
        <figcaption>The curve y = x² − 2 for x from 0 to 2. The shaded band still holds the root.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const curve = [];
  for (let x = X0; x <= X1; x += 0.02) curve.push([sx(x), sy(f(x))]);
  root.querySelector(".curve").setAttribute("d", `M${curve.join(" ")}`);

  const slider = root.querySelector("input");
  function draw() {
    const steps = Number(slider.value);
    let lo = 0;
    let hi = 2;
    for (let n = 0; n < steps; n++) {
      const mid = (lo + hi) / 2;
      if (f(lo) * f(mid) <= 0) hi = mid;
      else lo = mid;
    }
    const mid = (lo + hi) / 2;
    const band = root.querySelector(".area");
    band.setAttribute("x", sx(lo));
    band.setAttribute("width", sx(hi) - sx(lo));
    const dot = root.querySelector(".dot");
    dot.setAttribute("cx", sx(mid));
    dot.setAttribute("cy", sy(f(mid)));
    root.querySelector("output").textContent = steps;
    root.querySelector(".readout").innerHTML =
      `Root inside [${lo.toFixed(6)}, ${hi.toFixed(6)}], width ${(hi - lo).toExponential(1)}. ` +
      `<b class="warm">Next midpoint ${mid.toFixed(6)}</b>, f = ${f(mid).toFixed(6)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
