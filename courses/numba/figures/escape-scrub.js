const COLS = 32;
const ROWS = 20;
const LIMIT = 30;
const POINTS = COLS * ROWS;

function escapeStep(re, im) {
  let x = 0;
  let y = 0;
  for (let n = 1; n <= LIMIT; n++) {
    [x, y] = [x * x - y * y + re, 2 * x * y + im];
    if (x * x + y * y > 4) return n;
  }
  return Infinity;
}

const STEPS = Array.from({ length: POINTS }, (_, k) => {
  const re = -2 + ((k % COLS) + 0.5) * (2.6 / COLS);
  const im = 1.2 - (Math.floor(k / COLS) + 0.5) * (2.4 / ROWS);
  return escapeStep(re, im);
});

function loopWork(step) {
  return STEPS.reduce((sum, escape) => sum + Math.min(escape, step), 0);
}

function narrate(step, running, loop) {
  if (step === 0)
    return `Every point starts at <b>z = 0</b>. Move the slider to run the iteration one step at a time.`;
  const mask = POINTS * step;
  const share = Math.round((loop / mask) * 100);
  if (step === LIMIT)
    return `${running} points never escaped; they are inside the set and ran all ${LIMIT} steps. The loop did <b class="cool">${loop}</b> updates. The masked NumPy version swept all ${POINTS} points ${LIMIT} times, <b class="warm">${mask}</b> passes, and ${share}% of that was useful.`;
  return `After step ${step}, ${running} of ${POINTS} points are still running. The loop has stopped the others and done <b class="cool">${loop}</b> updates. The masked NumPy version has passed over every point each step: <b class="warm">${mask}</b>.`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Step <output></output>
      <input type="range" min="0" max="${LIMIT}" step="1" value="0"></label>
    <ol class="cells" style="--cols: ${COLS}; --cell: 1.25rem" aria-hidden="true">
      ${"<li></li>".repeat(POINTS)}
    </ol>
    <dl class="screen">
      <div><dt>Running</dt><dd class="running"></dd></div>
      <div><dt>Loop work</dt><dd class="loop" data-state="right"></dd></div>
      <div><dt>Mask work</dt><dd class="mask" data-state="wrong"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const cells = root.querySelectorAll(".cells li");

  function draw() {
    const step = Number(slider.value);
    cells.forEach((cell, k) => {
      cell.dataset.state = STEPS[k] > step ? "on" : "";
    });
    const running = STEPS.filter((escape) => escape > step).length;
    const loop = loopWork(step);
    root.querySelector("output").textContent = `${step} of ${LIMIT}`;
    root.querySelector(".running").textContent = `${running} of ${POINTS}`;
    root.querySelector(".loop").textContent = String(loop);
    root.querySelector(".mask").textContent = String(POINTS * step);
    root.querySelector(".readout").innerHTML = narrate(step, running, loop);
  }

  slider.addEventListener("input", draw);
  draw();
}
