const MODES = {
  value: {
    call: "setCount(count + 1)",
    item: "replace with 1",
    apply: () => 1,
    queued: (n) =>
      `Call ${n} reads <b class="warm">count = 0</b> from this render and queues “replace with 1”.`,
  },
  updater: {
    call: "setCount((c) => c + 1)",
    item: "(c) => c + 1",
    apply: (c) => c + 1,
    queued: (n) =>
      `Call ${n} queues the function itself. It never reads <b class="warm">count</b>.`,
  },
};
const CALLS = 3;
const LAST = 2 * CALLS + 1;

function results(mode) {
  const values = [];
  let value = 0;
  for (let i = 0; i < CALLS; i++) {
    value = mode.apply(value);
    values.push(value);
  }
  return values;
}

function narrate(mode, step, values) {
  if (step === 0)
    return 'This render shows <b class="warm">count = 0</b>. Drag the slider to click the button.';
  if (step <= CALLS) return mode.queued(step);
  if (step < LAST) {
    const before = step === CALLS + 1 ? 0 : values[step - CALLS - 2];
    return `After the handler returns, React runs item ${step - CALLS} on ${before} and gets ${values[step - CALLS - 1]}.`;
  }
  return `The next render shows <b class="cool">count = ${values.at(-1)}</b>.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Setter call">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "value"}">${mode.call}</button>`,
        )
        .join("")}
    </div>
    <label>Step <output></output>
      <input type="range" min="0" max="${LAST}" step="1" value="0"></label>
    <div class="plots">
      <figure>
        <figcaption>The click handler, in the render where count = 0</figcaption>
        <ol class="lines calls">${"<li></li>".repeat(CALLS)}</ol>
      </figure>
      <figure>
        <figcaption>React’s queue for count</figcaption>
        <ol class="lines queue">${"<li></li>".repeat(CALLS)}</ol>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const calls = root.querySelectorAll(".calls li");
  const queue = root.querySelectorAll(".queue li");
  let mode = MODES.value;

  function draw() {
    const step = Number(slider.value);
    const values = results(mode);
    root.querySelector("output").textContent = `${step} of ${LAST}`;
    calls.forEach((line, i) => {
      line.textContent = mode.call;
      line.classList.toggle("on", step === i + 1);
      line.classList.toggle("done", step > i + 1);
    });
    queue.forEach((line, i) => {
      const applied = step > CALLS + i;
      line.textContent =
        step > i ? mode.item + (applied ? `  → ${values[i]}` : "") : "";
      line.classList.toggle("on", step === CALLS + i + 1);
      line.classList.toggle("done", applied);
    });
    root.querySelector(".readout").innerHTML = narrate(mode, step, values);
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
