const N = 32;

function spectrum(freq) {
  const y = Array.from({ length: N }, (_, k) =>
    Math.sin((2 * Math.PI * freq * k) / N),
  );
  const bars = [];
  for (let n = 0; n <= N / 2; n++) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < N; k++) {
      re += y[k] * Math.cos((2 * Math.PI * k * n) / N);
      im -= y[k] * Math.sin((2 * Math.PI * k * n) / N);
    }
    bars.push(Math.hypot(re, im));
  }
  return bars;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Frequency = <output></output> Hz
      <input type="range" min="0" max="30" step="0.25" value="5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -1.3 1 2.6" preserveAspectRatio="none" role="img" aria-label="A sine and its samples">
          <path class="axis" d="M0 0H1"/>
          <path class="exact"/>
          <path class="warm stems"/>
        </svg>
        <figcaption>One second of the tone (dashed) and its 32 samples as stems.</figcaption>
      </figure>
      <figure>
        <svg viewBox="-0.5 -17 ${N / 2 + 1} 18" preserveAspectRatio="none" role="img" aria-label="Strength of each frequency">
          <path class="axis" d="M-0.5 0H${N / 2 + 0.5}"/>
          <path class="cool"/>
        </svg>
        <figcaption>The size of each frequency bin, n = 0 to ${N / 2}.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");

  function draw() {
    const freq = Number(slider.value);
    const curve = [];
    for (let i = 0; i <= 300; i++) {
      const t = i / 300;
      curve.push([t, -Math.sin(2 * Math.PI * freq * t)]);
    }
    root.querySelector(".exact").setAttribute("d", `M${curve.join(" ")}`);
    const stems = Array.from({ length: N }, (_, k) => {
      const y = -Math.sin((2 * Math.PI * freq * k) / N);
      return `M${k / N} 0V${y}`;
    }).join("");
    root.querySelector(".stems").setAttribute("d", stems);
    const bars = spectrum(freq);
    root
      .querySelector(".cool")
      .setAttribute("d", bars.map((h, n) => `M${n} 0V${-h}`).join(""));
    let peak = 0;
    for (let n = 1; n < bars.length; n++) if (bars[n] > bars[peak]) peak = n;
    root.querySelector("output").textContent = freq.toFixed(2);
    const note =
      freq > N / 2
        ? `above ${N / 2}, so it folds down`
        : "below half the sample rate";
    root.querySelector(".readout").innerHTML =
      `Tallest bin <b class="cool">${peak} Hz</b>, ${note}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
