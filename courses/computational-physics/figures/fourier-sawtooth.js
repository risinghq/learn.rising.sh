const MAX = 30;

function partial(t, terms) {
  let sum = 0;
  for (let n = 1; n <= terms; n++)
    sum += ((2 * (-1) ** (n + 1)) / n) * Math.sin(n * t);
  return sum;
}

export default function mount(root) {
  const W = 2 * Math.PI;
  root.innerHTML = `
    <label>Terms = <output></output>
      <input type="range" min="1" max="${MAX}" step="1" value="3"></label>
    <div class="plots">
      <figure>
        <svg viewBox="${-Math.PI} -4 ${W} 8" preserveAspectRatio="none" role="img" aria-label="Sum of sines and the sawtooth">
          <path class="axis" d="M${-Math.PI} 0H${Math.PI}"/>
          <path class="exact"/><path class="warm"/>
        </svg>
        <figcaption>The sum of sines (solid) and the sawtooth (dashed), one period.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 -2.4 ${MAX + 1} 4.8" preserveAspectRatio="none" role="img" aria-label="Weight of each sine">
          <path class="axis" d="M0 0H${MAX + 1}"/>
          <path class="cool"/>
        </svg>
        <figcaption>The weight of each sine, n = 1 to ${MAX}.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const ramp = [
    [-Math.PI, Math.PI],
    [Math.PI, -Math.PI],
  ];
  root.querySelector(".exact").setAttribute("d", `M${ramp.join(" ")}`);

  function draw() {
    const terms = Number(slider.value);
    const line = [];
    for (let i = 0; i <= 400; i++) {
      const t = -Math.PI + (W * i) / 400;
      line.push([t, -partial(t, terms)]);
    }
    let bars = "";
    for (let n = 1; n <= terms; n++)
      bars += `M${n} 0V${(-2 * (-1) ** (n + 1)) / n}`;
    root.querySelector(".warm").setAttribute("d", `M${line.join(" ")}`);
    root.querySelector(".cool").setAttribute("d", bars);
    const high = Math.max(...line.map((p) => -p[1]));
    root.querySelector("output").textContent = String(terms);
    root.querySelector(".readout").innerHTML =
      `Highest value <b class="warm">${high.toFixed(2)}</b>, ramp top ${Math.PI.toFixed(2)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
