const VALUES = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3];
const WIDTH = 5;
const WINDOWS = VALUES.length - WIDTH + 1;

const MODES = {
  resum: {
    label: "Re-sum",
    cost: (i) => (i + 1) * WIDTH,
    touched: (i, k) => k >= i && k < i + WIDTH,
  },
  running: {
    label: "Running total",
    cost: (i) => WIDTH + 2 * i,
    touched: (i, k) =>
      i === 0 ? k < WIDTH : k === i - 1 || k === i + WIDTH - 1,
  },
};

function windowSum(i) {
  return VALUES.slice(i, i + WIDTH).reduce((sum, value) => sum + value, 0);
}

function narrate(mode, i) {
  const total = windowSum(i);
  if (i === 0)
    return `The first window adds its ${WIDTH} values: total <b>${total}</b>. Both ways start the same.`;
  if (mode === MODES.resum)
    return `Window ${i + 1} adds all ${WIDTH} of its values again, though ${WIDTH - 1} of them were in the last sum. Total <b>${total}</b>, after <b class="warm">${mode.cost(i)}</b> operations so far.`;
  const enter = VALUES[i + WIDTH - 1];
  const leave = VALUES[i - 1];
  return `Window ${i + 1} keeps the last total, adds the ${enter} that enters and subtracts the ${leave} that leaves: <b>${windowSum(i - 1)} + ${enter} − ${leave} = ${total}</b>. That is <b class="cool">${mode.cost(i)}</b> operations so far.`;
}

function stateOf(mode, i, k) {
  if (mode.touched(i, k)) return "warm";
  if (k >= i && k < i + WIDTH) return "kept";
  return "";
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Method">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "resum"}">${mode.label}</button>`,
        )
        .join("")}
    </div>
    <label>Window <output></output>
      <input type="range" min="0" max="${WINDOWS - 1}" step="1" value="0"></label>
    <ol class="cells" style="--cols: ${VALUES.length}">
      ${VALUES.map((value) => `<li>${value}</li>`).join("")}
    </ol>
    <dl class="screen">
      <div><dt>Mean</dt><dd class="mean"></dd></div>
      <div><dt>Re-sum</dt><dd class="resum"></dd></div>
      <div><dt>Running total</dt><dd class="running"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const cells = root.querySelectorAll(".cells li");
  let mode = MODES.resum;

  function draw() {
    const i = Number(slider.value);
    cells.forEach((cell, k) => {
      cell.dataset.state = stateOf(mode, i, k);
    });
    root.querySelector("output").textContent = `${i + 1} of ${WINDOWS}`;
    root.querySelector(".mean").textContent = String(windowSum(i) / WIDTH);
    root.querySelector(".resum").textContent = String(MODES.resum.cost(i));
    root.querySelector(".running").textContent = String(MODES.running.cost(i));
    root.querySelector(".readout").innerHTML = narrate(mode, i);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      mode = MODES[button.dataset.mode];
      for (const other of buttons)
        other.setAttribute("aria-pressed", String(other === button));
      draw();
    });
  }
  slider.addEventListener("input", draw);
  draw();
}
