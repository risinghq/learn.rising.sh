const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const Y_MAX = 1.1;
const CX = 200;
const CY = 135;
const R = 95;
const RAD = Math.PI / 180;

const x = (degrees) => LEFT + ((RIGHT - LEFT) * degrees) / 90;
const y = (value) => BOTTOM - ((BOTTOM - TOP) * value) / Y_MAX;

const length = (degrees) => Math.abs(Math.cos(2 * degrees * RAD));
const xx = (degrees) => Math.sin(2 * degrees * RAD);

function sphere() {
  return (
    `<circle class="axis" cx="${CX}" cy="${CY}" r="${R}"/>` +
    `<line class="axis" x1="${CX - R}" x2="${CX + R}" y1="${CY}" y2="${CY}"/>` +
    `<line class="axis" x1="${CX}" x2="${CX}" y1="${CY - R}" y2="${CY + R}"/>` +
    `<text class="tick" x="${CX}" y="${CY - R - 8}" text-anchor="middle">|0⟩</text>` +
    `<text class="tick" x="${CX}" y="${CY + R + 20}" text-anchor="middle">|1⟩</text>` +
    `<text class="tick" x="${CX + R + 8}" y="${CY + 4}">X</text>`
  );
}

function vector(degrees) {
  const z = Math.cos(2 * degrees * RAD);
  const tip = CY - R * z;
  return Math.abs(z) < 0.01
    ? `<circle class="dot warm" cx="${CX}" cy="${CY}" r="4"/>`
    : `<line class="warm" x1="${CX}" x2="${CX}" y1="${CY}" y2="${tip}"/><circle class="dot warm" cx="${CX}" cy="${tip}" r="4"/>`;
}

function axes() {
  const yTicks = [0, 0.5, 1]
    .map(
      (v) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${LEFT - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
    )
    .join("");
  const xTicks = [0, 15, 30, 45, 60, 75, 90]
    .map(
      (d) =>
        `<line class="axis" x1="${x(d)}" x2="${x(d)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(d)}" y="${BOTTOM + 20}" text-anchor="middle">${d}°</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">θ</text>`;
}

function path(f, className) {
  const points = Array.from({ length: 91 }, (_, d) => `${x(d)} ${y(f(d))}`);
  return `<path class="${className}" d="M${points.join("L")}"/>`;
}

function curves(degrees) {
  return (
    `<line class="exact" x1="${LEFT}" x2="${RIGHT}" y1="${y(1)}" y2="${y(1)}"/>` +
    path(length, "warm") +
    path(xx, "cool") +
    `<line class="axis" x1="${x(degrees)}" x2="${x(degrees)}" y1="${TOP}" y2="${BOTTOM}"/>` +
    `<circle class="dot warm" cx="${x(degrees)}" cy="${y(length(degrees))}" r="4"/>` +
    `<circle class="dot cool" cx="${x(degrees)}" cy="${y(xx(degrees))}" r="4"/>`
  );
}

function readout(degrees) {
  const r = length(degrees).toFixed(2);
  const c = xx(degrees).toFixed(2);
  const start = `At θ = ${degrees}°, qubit 0 on its own has a Bloch vector of length <b class="warm">${r}</b>. Together the qubits give ⟨ZZ⟩ = 1 and ⟨XX⟩ = <b class="cool">${c}</b>. `;
  if (Number(r) === 0)
    return `${start}<code>plot_bloch_multivector</code> draws two empty spheres for the most correlated state there is.`;
  if (Number(c) === 0)
    return `${start}The state is a product, so the spheres tell the whole story.`;
  return `${start}The spheres show the shrinking arrow and nothing of the ${c}.`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>θ <output data-for="theta"></output>
      <input type="range" data-for="theta" min="0" max="90" value="30" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A cut through the Bloch sphere of qubit 0, with its vector along Z">
          <g class="sphere">${sphere()}</g>
          <g class="vector"></g>
        </svg>
        <figcaption>The Bloch sphere of qubit 0 in cos θ|00⟩ + sin θ|11⟩, cut through X and Z</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The length of the Bloch vector and the correlations XX and ZZ against theta">
          <defs><clipPath id="bloch-shrink-plot"><rect x="${LEFT}" y="${TOP}" width="${RIGHT - LEFT}" height="${BOTTOM - TOP}"/></clipPath></defs>
          <g class="axes">${axes()}</g>
          <g class="data" clip-path="url(#bloch-shrink-plot)"></g>
        </svg>
        <figcaption>Orange: the length of one qubit's vector, |cos 2θ|. Blue: ⟨XX⟩ = sin 2θ. Dashed: ⟨ZZ⟩ = 1</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="theta"]');

  function draw() {
    const degrees = Number(slider.value);
    root.querySelector('output[data-for="theta"]').textContent = `${degrees}°`;
    root.querySelector(".vector").innerHTML = vector(degrees);
    root.querySelector(".data").innerHTML = curves(degrees);
    root.querySelector(".readout").innerHTML = readout(degrees);
  }

  slider.addEventListener("input", draw);
  draw();
}
