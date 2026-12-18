const RUNS = 30;
const SPREAD = Math.sqrt(0.5 - (2 / Math.PI) ** 2);

function generator(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function estimate(random, n) {
  let total = 0;
  for (let i = 0; i < n; i++) total += Math.sin(Math.PI * random());
  return (Math.PI * total) / n;
}

function bars(values) {
  return values.map((v, i) => `M${i + 0.5} -2V${-v}`).join(" ");
}

export default function mount(root) {
  root.innerHTML = `
    <label>N = <output class="n"></output>
      <input class="n" type="range" min="1" max="4" step="0.25" value="2"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -3.2 ${RUNS} 2.4" preserveAspectRatio="none" role="img" aria-label="Thirty Monte Carlo estimates of the integral of sine">
          <path class="axis" d="M0 -2H${RUNS}"/>
          <path class="cool"/>
          <path class="warm" d="M0 -2.1H${RUNS} M0 -1.9H${RUNS}"/>
        </svg>
        <figcaption>Thirty independent estimates of the integral of sin x from 0 to π, whose true value is 2 (the axis). Each blue bar reaches one estimate. The orange lines mark one standard error.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input.n");

  function draw() {
    const n = Math.round(10 ** Number(slider.value));
    const random = generator(7);
    const values = Array.from({ length: RUNS }, () => estimate(random, n));
    const sigma = (Math.PI * SPREAD) / Math.sqrt(n);
    const band = Math.min(sigma, 0.95);
    root.querySelector(".cool").setAttribute("d", bars(values));
    root
      .querySelector(".warm")
      .setAttribute("d", `M0 ${-2 - band}H${RUNS} M0 ${-2 + band}H${RUNS}`);
    root.querySelector("output.n").textContent = String(n);
    root.querySelector(".readout").textContent =
      `${n} points per run: one standard error is ${sigma.toFixed(3)}. Ten times more points shrink it by 3.2.`;
  }

  slider.addEventListener("input", draw);
  draw();
}
