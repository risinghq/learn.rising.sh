function lyapunov(mu) {
  let x = 0.2;
  for (let n = 0; n < 500; n++) x = mu * x * (1 - x);
  let sum = 0;
  for (let n = 0; n < 5000; n++) {
    x = mu * x * (1 - x);
    sum += Math.log(Math.abs(mu * (1 - 2 * x)) + 1e-12);
  }
  return sum / 5000;
}

export default function mount(root) {
  const LO = 2.5;
  const HI = 4;
  const COLUMNS = 300;
  root.innerHTML = `
    <label>μ = <output></output>
      <input type="range" min="${LO}" max="${HI}" step="0.005" value="3.2"></label>
    <div class="plots">
      <figure>
        <svg viewBox="${LO} -0.05 ${HI - LO} 1.1" preserveAspectRatio="none" role="img" aria-label="Long-run values of x against mu">
          <path class="axis" d="M${LO} 1H${HI}"/><path class="curve"/><path class="exact marker"/>
        </svg>
        <figcaption>Long-run values of x for each μ.</figcaption>
      </figure>
      <figure>
        <svg viewBox="${LO} -1 ${HI - LO} 3" preserveAspectRatio="none" role="img" aria-label="Lyapunov exponent against mu">
          <path class="axis" d="M${LO} 0H${HI}"/><path class="warm"/><path class="exact marker"/>
        </svg>
        <figcaption>The Lyapunov exponent λ. Above the line it is positive.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const dots = [];
  const exponent = [];
  for (let i = 0; i <= COLUMNS; i++) {
    const mu = LO + ((HI - LO) * i) / COLUMNS;
    let x = 0.2;
    for (let n = 0; n < 300; n++) x = mu * x * (1 - x);
    let sum = 0;
    for (let n = 0; n < 400; n++) {
      x = mu * x * (1 - x);
      sum += Math.log(Math.abs(mu * (1 - 2 * x)) + 1e-12);
      if (n < 60) dots.push(`M${mu} ${1 - x}v0.004`);
    }
    exponent.push([mu, -Math.max(-1, Math.min(2, sum / 400))]);
  }
  root.querySelector(".curve").setAttribute("d", dots.join(""));
  root.querySelector(".warm").setAttribute("d", `M${exponent.join(" ")}`);
  const marks = root.querySelectorAll(".marker");

  function draw() {
    const mu = Number(slider.value);
    marks[0].setAttribute("d", `M${mu} -0.05V1.05`);
    marks[1].setAttribute("d", `M${mu} -1V2`);
    const lambda = lyapunov(mu);
    root.querySelector("output").textContent = mu.toFixed(3);
    const word = lambda > 0.01 ? "chaos" : "regular";
    root.querySelector(".readout").innerHTML =
      `λ = <b class="${lambda > 0.01 ? "warm" : "cool"}">${lambda.toFixed(3)}</b> (${word})`;
  }
  slider.addEventListener("input", draw);
  draw();
}
