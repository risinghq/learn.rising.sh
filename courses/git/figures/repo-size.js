const W = 400;
const H = 280;
const LEFT = 52;
const RIGHT = 372;
const TOP = 20;
const BOTTOM = 240;
const COMMITS = 100;
const MAX_MB = 60;
const FULL_KB = 574;
const KB_PER_PERCENT = 11.7;

const x = (commit) => LEFT + ((RIGHT - LEFT) * commit) / COMMITS;
const y = (mb) => BOTTOM - ((BOTTOM - TOP) * mb) / MAX_MB;

const deltaKb = (percent) => Math.min(FULL_KB, KB_PER_PERCENT * percent);
const packMb = (commit, perCommitKb) =>
  (FULL_KB + (commit - 1) * perCommitKb) / 1000;

function line(cls, perCommitKb) {
  const points = [];
  for (let commit = 1; commit <= COMMITS; commit++)
    points.push(
      `${x(commit).toFixed(1)} ${y(packMb(commit, perCommitKb)).toFixed(1)}`,
    );
  return `<path class="${cls}" d="M${points.join("L")}"/>`;
}

function axes() {
  const yTicks = [0, 20, 40, 60]
    .map(
      (mb) =>
        `<line class="axis" x1="${LEFT - 4}" x2="${LEFT}" y1="${y(mb)}" y2="${y(mb)}"/><text class="tick" x="${LEFT - 8}" y="${y(mb) + 4}" text-anchor="end">${mb}</text>`,
    )
    .join("");
  const xTicks = [1, 50, 100]
    .map(
      (commit) =>
        `<line class="axis" x1="${x(commit)}" x2="${x(commit)}" y1="${BOTTOM}" y2="${BOTTOM + 4}"/><text class="tick" x="${x(commit)}" y="${BOTTOM + 20}" text-anchor="middle">${commit}</text>`,
    )
    .join("");
  return `<line class="axis" x1="${LEFT}" x2="${LEFT}" y1="${TOP}" y2="${BOTTOM}"/><line class="axis" x1="${LEFT}" x2="${RIGHT}" y1="${BOTTOM}" y2="${BOTTOM}"/>${yTicks}${xTicks}<text class="tick" x="${LEFT}" y="${TOP - 6}">MB</text><text class="tick" x="${RIGHT}" y="${BOTTOM + 36}" text-anchor="end">commits</text>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Packed repository size against the number of commits, for a CSV file and the same file gzipped">
          <g class="axes">${axes()}</g>
          <g class="lines"></g>
        </svg>
        <figcaption>Size of the packed history after <code>git gc --aggressive</code>, measured on a 40,000-row CSV of 1.33 MB. Blue is the plain CSV, orange the same file as <code>.csv.gz</code></figcaption>
      </figure>
    </div>
    <label>rows changed per commit <output data-for="percent"></output>
      <input type="range" data-for="percent" min="1" max="50" value="5" />
    </label>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="percent"]');

  function draw() {
    const percent = Number(slider.value);
    root.querySelector('output[data-for="percent"]').textContent =
      `${percent}%`;
    const textKb = deltaKb(percent);
    root.querySelector(".lines").innerHTML =
      line("warm", FULL_KB) + line("cool", textKb);
    const textMb = packMb(COMMITS, textKb);
    const gzipMb = packMb(COMMITS, FULL_KB);
    const verdict =
      textKb >= FULL_KB
        ? "When half the rows change, the delta is as large as the file, and the plain CSV costs as much as the compressed one."
        : `The plain CSV is ${(gzipMb / textMb).toFixed(0)} times smaller.`;
    root.querySelector(".readout").innerHTML =
      `After ${COMMITS} commits the CSV history packs to <b class="cool">${textMb.toFixed(1)} MB</b>, about ${textKb.toFixed(0)} KB per commit. The gzipped copy packs to <b class="warm">${gzipMb.toFixed(1)} MB</b>: a one-row change rewrites the whole compressed stream, so git finds no delta and stores all ${FULL_KB} KB again. ${verdict}`;
  }

  slider.addEventListener("input", draw);
  draw();
}
