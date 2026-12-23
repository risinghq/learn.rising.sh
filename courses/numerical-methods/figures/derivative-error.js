const EPS = 2 ** -52;
const SLOPE = Math.cos(1);
const forward = (h) => Math.abs((Math.sin(1 + h) - Math.sin(1)) / h - SLOPE);
const central = (h) =>
  Math.abs((Math.sin(1 + h) - Math.sin(1 - h)) / (2 * h) - SLOPE);
const model = (h) => (h * h * Math.cos(1)) / 6 + (EPS * Math.sin(1)) / h;
const power = (k) =>
  `10${String(k)
    .replace("-", "⁻")
    .replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d])}`;

export default function mount(root) {
  const W = 400;
  const H = 280;
  const LEFT = 48;
  const BOTTOM = 252;
  const K0 = -15;
  const K1 = 0;
  const E0 = -16;
  const E1 = 0;
  const sx = (k) => LEFT + ((k - K0) / (K1 - K0)) * (W - LEFT - 24);
  const sy = (e) =>
    BOTTOM - ((Math.log10(Math.max(e, 1e-16)) - E0) / (E1 - E0)) * (BOTTOM - 8);

  const xTicks = [-15, -12, -9, -6, -3, 0];
  const yTicks = [-16, -12, -8, -4, 0];
  root.innerHTML = `
    <label>Step h = <output></output>
      <input type="range" min="-14" max="-1" step="0.25" value="-5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Error of forward and central differences against the step, on log axes">
          <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
          ${xTicks.map((k) => `<text class="tick" x="${sx(k)}" y="${H - 8}" text-anchor="middle">${power(k)}</text>`).join("")}
          ${yTicks.map((e) => `<text class="tick" x="${LEFT - 6}" y="${sy(10 ** e) + 4}" text-anchor="end">${power(e)}</text>`).join("")}
          <path class="exact"/>
          <path class="warm"/>
          <path class="cool"/>
          <circle class="dot warm" r="4"/>
          <circle class="dot cool" r="4"/>
        </svg>
        <figcaption>Error of the slope of sin at 1 against the step h, both on log scales. Orange is the forward difference, blue the central difference, dashed the model h²/6 · |f‴| + ε · |f| / h.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const line = (error) => {
    const points = [];
    for (let k = K0; k <= K1; k += 0.05)
      points.push([sx(k), sy(error(10 ** k))]);
    return `M${points.join(" ")}`;
  };
  root.querySelector("path.exact").setAttribute("d", line(model));
  root.querySelector("path.warm").setAttribute("d", line(forward));
  root.querySelector("path.cool").setAttribute("d", line(central));

  const slider = root.querySelector("input");
  const [warm, cool] = root.querySelectorAll("circle.dot");
  function draw() {
    const k = Number(slider.value);
    const h = 10 ** k;
    const [ef, ec] = [forward(h), central(h)];
    warm.setAttribute("cx", sx(k));
    warm.setAttribute("cy", sy(ef));
    cool.setAttribute("cx", sx(k));
    cool.setAttribute("cy", sy(ec));
    root.querySelector("output").textContent = h.toExponential(1);
    root.querySelector(".readout").innerHTML =
      `<b class="warm">Forward error</b> ${ef.toExponential(1)}. ` +
      `<b class="cool">Central error</b> ${ec.toExponential(1)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
