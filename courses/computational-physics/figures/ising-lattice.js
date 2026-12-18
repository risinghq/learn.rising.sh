const L = 24;
const CRITICAL = 2 / Math.log(1 + Math.SQRT2);

function generator(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sweep(spins, kT, random) {
  for (let k = 0; k < L * L; k++) {
    const i = Math.floor(L * random());
    const j = Math.floor(L * random());
    const around =
      spins[((i + L - 1) % L) * L + j] +
      spins[((i + 1) % L) * L + j] +
      spins[i * L + ((j + L - 1) % L)] +
      spins[i * L + ((j + 1) % L)];
    const cost = 2 * spins[i * L + j] * around;
    if (cost <= 0 || random() < Math.exp(-cost / kT)) spins[i * L + j] *= -1;
  }
}

function run(kT, sweeps) {
  const random = generator(11);
  const spins = Array.from({ length: L * L }, () => 1);
  for (let s = 0; s < sweeps; s++) sweep(spins, kT, random);
  return spins;
}

function cells(spins, sign) {
  let d = "";
  spins.forEach((s, k) => {
    if (s === sign) d += `M${k % L} ${Math.floor(k / L)}h1v1h-1z`;
  });
  return d;
}

export default function mount(root) {
  root.innerHTML = `
    <label>kT = <output class="kt"></output>
      <input class="kt" type="range" min="1" max="4" step="0.1" value="2.3"></label>
    <label>Sweeps = <output class="sweeps"></output>
      <input class="sweeps" type="range" min="0" max="200" step="10" value="100"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${L} ${L}" role="img" aria-label="Grid of up and down spins">
          <path class="warm"/><path class="cool"/>
        </svg>
        <figcaption>A 24 by 24 grid of spins that all start up (orange). Blue cells are down. The critical temperature of the infinite lattice is 2.269.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const temperature = root.querySelector("input.kt");
  const sweeps = root.querySelector("input.sweeps");

  function draw() {
    const kT = Number(temperature.value);
    const count = Number(sweeps.value);
    const spins = run(kT, count);
    const magnet = Math.abs(spins.reduce((a, b) => a + b, 0)) / (L * L);
    root.querySelector(".warm").setAttribute("d", cells(spins, 1));
    root.querySelector(".cool").setAttribute("d", cells(spins, -1));
    root.querySelector("output.kt").textContent = kT.toFixed(1);
    root.querySelector("output.sweeps").textContent = String(count);
    const phase = kT < CRITICAL ? "below" : "above";
    root.querySelector(".readout").textContent =
      `kT = ${kT.toFixed(1)} is ${phase} the critical ${CRITICAL.toFixed(3)}. Magnetization per spin: ${magnet.toFixed(2)}.`;
  }

  temperature.addEventListener("input", draw);
  sweeps.addEventListener("input", draw);
  draw();
}
