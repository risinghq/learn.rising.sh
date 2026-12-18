const W = 400;
const H = 300;
const CX = 200;
const CY = 130;
const R = 100;
const T = 6;
const PULSES = [1.5, 4.5];
const SIGMA = 1 / 3;
const OFFSETS = [
  -2.037, -1.534, -1.258, -1.054, -0.887, -0.742, -0.61, -0.489, -0.374, -0.264,
  -0.157, -0.052, 0.052, 0.157, 0.264, 0.374, 0.489, 0.61, 0.742, 0.887, 1.054,
  1.258, 1.534, 2.037,
].map((z) => z * SIGMA);
const LINE_LEFT = 60;
const LINE_RIGHT = 340;
const LINE_Y = 270;

const free = (t) => t;

function echoed(t) {
  let elapsed = 0;
  let sign = 1;
  let last = 0;
  for (const pulse of PULSES) {
    if (t <= pulse) break;
    elapsed += sign * (pulse - last);
    sign = -sign;
    last = pulse;
  }
  return elapsed + sign * (t - last);
}

function phases(t, clock) {
  return OFFSETS.map((offset) => offset * clock(t));
}

function coherence(angles) {
  const x = angles.reduce((sum, a) => sum + Math.cos(a), 0) / angles.length;
  const y = angles.reduce((sum, a) => sum + Math.sin(a), 0) / angles.length;
  return [x, y];
}

function equator() {
  return (
    `<circle class="axis" cx="${CX}" cy="${CY}" r="${R}"/>` +
    `<line class="axis" x1="${CX - R}" x2="${CX + R}" y1="${CY}" y2="${CY}"/>` +
    `<line class="axis" x1="${CX}" x2="${CX}" y1="${CY - R}" y2="${CY + R}"/>` +
    `<text class="tick" x="${CX + R + 8}" y="${CY + 4}">X</text>` +
    `<text class="tick" x="${CX}" y="${CY - R - 8}" text-anchor="middle">Y</text>`
  );
}

function timeline(pulses) {
  const x = (t) => LINE_LEFT + ((LINE_RIGHT - LINE_LEFT) * t) / T;
  const marks = pulses
    .map(
      (p) =>
        `<line class="cool" style="stroke-width:3px" x1="${x(p)}" x2="${x(p)}" y1="${LINE_Y - 8}" y2="${LINE_Y + 8}"/>`,
    )
    .join("");
  return (
    `<line class="axis" x1="${LINE_LEFT}" x2="${LINE_RIGHT}" y1="${LINE_Y}" y2="${LINE_Y}"/>` +
    `<text class="tick" x="${LINE_LEFT - 8}" y="${LINE_Y + 4}" text-anchor="end">0</text>` +
    `<text class="tick" x="${LINE_RIGHT + 8}" y="${LINE_Y + 4}">${T} µs</text>` +
    marks
  );
}

function cursor(t) {
  const x = LINE_LEFT + ((LINE_RIGHT - LINE_LEFT) * t) / T;
  return `<circle class="dot" cx="${x}" cy="${LINE_Y}" r="4"/>`;
}

function runs(angles, tone) {
  const [mx, my] = coherence(angles);
  const dots = angles
    .map(
      (a) =>
        `<circle class="dot ${tone}" cx="${CX + R * Math.cos(a)}" cy="${CY - R * Math.sin(a)}" r="3.5"/>`,
    )
    .join("");
  const mean = `<line class="${tone}" style="stroke-width:4px;stroke-linecap:round" x1="${CX}" y1="${CY}" x2="${CX + R * mx}" y2="${CY - R * my}"/>`;
  return dots + mean;
}

function length(angles) {
  const [x, y] = coherence(angles);
  return Math.hypot(x, y);
}

function readout(t) {
  const idle = Math.round(100 * length(phases(t, free)));
  const echo = Math.round(100 * length(phases(t, echoed)));
  const start = `After ${t.toFixed(1)} µs, the average of the 24 runs keeps <b class="warm">${idle}%</b> of its length when the qubit is left idle, and <b class="cool">${echo}%</b> with the X pulses. `;
  if (t < PULSES[0])
    return `${start}Each run turns at its own speed, so the runs fan out the same way in both.`;
  if (t < T)
    return `${start}Each X pulse mirrors every phase across the X axis. A fast run is now behind, and the same speed brings it back.`;
  return `${start}At the end every run is back where it started. The offsets cancel because each was constant during the run.`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Time idle <output data-for="time"></output>
      <input type="range" data-for="time" min="0" max="${T}" step="0.1" value="${T}" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The equator of the Bloch sphere seen from above, with 24 runs of an idle qubit spreading out">
          <g>${equator()}${timeline([])}</g>
          <g class="idle"></g>
        </svg>
        <figcaption>Left idle: 24 runs, each with its own small frequency offset</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The same 24 runs with X pulses at 1.5 and 4.5 microseconds, coming back together">
          <g>${equator()}${timeline(PULSES)}</g>
          <g class="echo"></g>
        </svg>
        <figcaption>The same runs with an X pulse at 1.5 µs and at 4.5 µs</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="time"]');

  function draw() {
    const t = Number(slider.value);
    root.querySelector('output[data-for="time"]').textContent =
      `${t.toFixed(1)} µs`;
    root.querySelector(".idle").innerHTML =
      runs(phases(t, free), "warm") + cursor(t);
    root.querySelector(".echo").innerHTML =
      runs(phases(t, echoed), "cool") + cursor(t);
    root.querySelector(".readout").innerHTML = readout(t);
  }

  slider.addEventListener("input", draw);
  draw();
}
