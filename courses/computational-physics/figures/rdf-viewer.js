const BINS = [
  { r: 0.9, solid: 0.19, liquid: 0.24, gas: 0.26 },
  { r: 1.1, solid: 3.15, liquid: 2.23, gas: 1.68 },
  { r: 1.3, solid: 0.02, liquid: 1.18, gas: 1.51 },
  { r: 1.5, solid: 0.86, liquid: 0.68, gas: 1.07 },
  { r: 1.7, solid: 0.64, liquid: 0.75, gas: 0.99 },
  { r: 1.9, solid: 1.69, liquid: 1.02, gas: 1.11 },
  { r: 2.1, solid: 0.88, liquid: 1.2, gas: 1.17 },
];
const STATES = [
  { key: "gas", name: "gas", rho: 0.1, T: 1.5 },
  { key: "liquid", name: "liquid", rho: 0.8, T: 1.0 },
  { key: "solid", name: "solid", rho: 1.2, T: 0.4 },
];
const TOP = 3.5;
const BAR = 0.14;

function bars(state) {
  return BINS.map(
    ({ r, ...g }) =>
      `<rect class="cool" x="${(r - BAR / 2).toFixed(2)}" y="${-g[state]}" width="${BAR}" height="${g[state]}"/>`,
  ).join("");
}

export default function mount(root) {
  root.innerHTML = `
    <label>Density = <output class="rho"></output>
      <input class="rho" type="range" min="0" max="2" step="1" value="1"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0.7 ${-TOP} 1.6 ${TOP}" preserveAspectRatio="none" role="img" aria-label="Radial distribution function bars by distance">
          <path class="axis" d="M0.7 0H2.3"/>
          <path class="warm" d="M0.7 -1H2.3"/>
          <g class="bars"></g>
        </svg>
        <figcaption>The measured g(r) from 108 atoms. The orange line is the ideal gas, g = 1. Bars are the average over 30 snapshots in shells of width 0.2.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input.rho");

  function draw() {
    const { key: state, name, rho, T } = STATES[Number(slider.value)];
    root.querySelector("output.rho").textContent = `${rho} (${name}, T = ${T})`;
    root.querySelector(".bars").innerHTML = bars(state);
    const first = BINS.reduce((a, b) => (b[state] > a[state] ? b : a));
    const gap = BINS[2][state];
    root.querySelector(".readout").innerHTML =
      `Tallest bar <b class="cool">${first[state].toFixed(2)}</b> at r = ${first.r.toFixed(1)}, bar at r = 1.3 <b class="warm">${gap.toFixed(2)}</b>`;
  }
  slider.addEventListener("input", draw);
  draw();
}
