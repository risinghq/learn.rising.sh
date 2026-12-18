const W = 400;
const H = 280;
const LEFT = 64;
const RIGHT = 388;
const TOP = 34;
const ROW = 34;
const MARK = 9;
const WRONG_STEP = 1;
const ERROR_RATE = 0.05;

const commitX = (i, n) => LEFT + ((RIGHT - LEFT) * i) / n;

function bisect(n, firstBad, flaky) {
  let good = 0;
  let bad = n;
  const rows = [{ good, bad }];
  while (bad - good > 1) {
    const tested = Math.floor((good + bad) / 2);
    const truth = tested >= firstBad;
    const answer = flaky && rows.length - 1 === WRONG_STEP ? !truth : truth;
    if (answer) bad = tested;
    else good = tested;
    rows.push({ good, bad, tested, answer, wrong: answer !== truth });
  }
  return rows;
}

function row(n, { good, bad, tested, answer }, y) {
  const commits = Array.from({ length: n + 1 }, (_, i) => {
    const cls = i <= good ? "cool" : i >= bad ? "warm" : "axis";
    const x = commitX(i, n);
    return `<line class="${cls}" x1="${x}" x2="${x}" y1="${y - MARK}" y2="${y + MARK}"/>`;
  }).join("");
  const dot =
    tested === undefined
      ? ""
      : `<circle class="dot ${answer ? "warm" : "cool"}" cx="${commitX(tested, n)}" cy="${y - MARK - 6}" r="3.5"/>`;
  return commits + dot;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes">
      <button type="button" data-mode="reliable" aria-pressed="true">Reliable test</button>
      <button type="button" data-mode="flaky" aria-pressed="false">One wrong answer</button>
    </div>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Each test of git bisect splits the commits it has not classified yet in half">
          <g class="rows"></g>
        </svg>
        <figcaption>Each row is one test. Blue commits are known good, orange known bad, grey not yet known; the dot is the commit tested. The dashed line is the real first bad commit</figcaption>
      </figure>
    </div>
    <label>commits since the last good one <output data-for="n"></output>
      <input type="range" data-for="n" min="4" max="64" value="40" />
    </label>
    <label>first bad commit <output data-for="bad"></output>
      <input type="range" data-for="bad" min="1" max="40" value="26" />
    </label>
    <p class="readout" aria-live="polite"></p>`;

  const nSlider = root.querySelector('input[data-for="n"]');
  const badSlider = root.querySelector('input[data-for="bad"]');
  let flaky = false;

  function draw() {
    const n = Number(nSlider.value);
    badSlider.max = String(n);
    const firstBad = Math.min(Number(badSlider.value), n);
    badSlider.value = String(firstBad);
    root.querySelector('output[data-for="n"]').textContent = n;
    root.querySelector('output[data-for="bad"]').textContent = firstBad;

    const rows = bisect(n, firstBad, flaky);
    const tests = rows.length - 1;
    const bottom = TOP + tests * ROW;
    const truthX = commitX(firstBad, n);
    root.querySelector(".rows").innerHTML =
      `<line class="exact" x1="${truthX}" x2="${truthX}" y1="${TOP - MARK - 12}" y2="${bottom + MARK + 4}"/>` +
      rows
        .map(
          (r, k) =>
            `<text class="tick" x="8" y="${TOP + k * ROW + 5}">${k ? `test ${k}` : "start"}</text>${row(n, r, TOP + k * ROW)}`,
        )
        .join("");

    for (const button of root.querySelectorAll("[data-mode]"))
      button.setAttribute(
        "aria-pressed",
        String((button.dataset.mode === "flaky") === flaky),
      );

    const blamed = rows[tests].bad;
    const allRight = (1 - ERROR_RATE) ** tests;
    const result =
      blamed === firstBad
        ? `bisect names commit <b class="warm">${blamed}</b> after <b class="warm">${tests}</b> tests. Testing each commit in turn would take up to ${n - 1}.`
        : `bisect names commit <b class="warm">${blamed}</b>, but the first bad commit is ${firstBad}. It never tests a commit twice, so the wrong answer in test ${WRONG_STEP + 1} sent every later test into the wrong half.`;
    root.querySelector(".readout").innerHTML =
      `${result} A test that gives the wrong answer ${ERROR_RATE * 100}% of the time gets all ${tests} answers right with probability 0.95<sup>${tests}</sup> = ${allRight.toFixed(2)}.`;
  }

  for (const button of root.querySelectorAll("[data-mode]"))
    button.addEventListener("click", () => {
      flaky = button.dataset.mode === "flaky";
      draw();
    });
  nSlider.addEventListener("input", draw);
  badSlider.addEventListener("input", draw);
  draw();
}
