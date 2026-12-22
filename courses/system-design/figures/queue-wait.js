const SERVICES = [
  { key: "random", label: "service time varies" },
  { key: "fixed", label: "service time fixed" },
];
const TOP = 20;
const SPAN = 1000;
const W = 400;
const H = 280;
const LEFT = 40;
const BOTTOM = 252;
const sx = (load) => LEFT + load * (W - LEFT - 16);
const sy = (wait) => BOTTOM - (Math.min(wait, TOP) / TOP) * (BOTTOM - 8);
const tx = (t) => LEFT + (t / SPAN) * (W - LEFT - 16);
const timeInSystem = {
  random: (load) => 1 / (1 - load),
  fixed: (load) => 1 + load / (2 * (1 - load)),
};
const serviceTime = {
  random: (exponential) => exponential(1),
  fixed: () => 1,
};
const times = (value) =>
  value < 10 ? value.toFixed(1) : Math.round(value).toString();

function curve(wait) {
  const points = [];
  for (let step = 0; step <= 400; step++) {
    const load = step / 400;
    if (load >= 1 || wait(load) > TOP) break;
    points.push([sx(load), sy(wait(load))]);
  }
  return `M${points.join(" ")}`;
}

/** Exponential waits from a fixed seed: every figure must open on the same picture. */
function waits() {
  let state = 7;
  return (rate) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return -Math.log(1 - state / 2 ** 32) / rate;
  };
}

function simulate(load, service, exponential) {
  const points = [[0, 0]];
  let t = 0;
  let queue = 0;
  let peak = 0;
  let nextArrival = exponential(load);
  let nextDone = Infinity;
  while (t < SPAN) {
    if (nextArrival < nextDone) {
      t = nextArrival;
      queue++;
      if (queue === 1) nextDone = t + service(exponential);
      nextArrival = t + exponential(load);
    } else {
      t = nextDone;
      queue--;
      nextDone = queue > 0 ? t + service(exponential) : Infinity;
    }
    peak = Math.max(peak, queue);
    points.push([Math.min(t, SPAN), queue]);
  }
  return { points, peak };
}

function trace({ points, peak }) {
  const top = Math.max(10, Math.ceil(peak / 10) * 10);
  const qy = (n) => BOTTOM - (n / top) * (BOTTOM - 8);
  const steps = points.flatMap(([t, n], i) =>
    i === 0
      ? [[tx(t), qy(n)]]
      : [
          [tx(t), qy(points[i - 1][1])],
          [tx(t), qy(n)],
        ],
  );
  return { d: `M${steps.join(" ")}`, top, qy };
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="How long one event takes">
      ${SERVICES.map(({ key, label }) => `<button type="button" data-service="${key}">${label}</button>`).join("")}
    </div>
    <label>Worker busy <output></output>
      <input type="range" min="10" max="99" step="1" value="80"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Time an event spends in the queue and the worker, against how busy the worker is">
          <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
          ${[0, 0.25, 0.5, 0.75, 1].map((load) => `<text class="tick" x="${sx(load)}" y="${H - 8}" text-anchor="middle">${100 * load}%</text>`).join("")}
          ${[0, 10, 20].map((n) => `<text class="tick" x="${LEFT - 6}" y="${sy(n) + 4}" text-anchor="end">${n}×</text>`).join("")}
          ${SERVICES.map(({ key }) => `<path data-service="${key}" d="${curve(timeInSystem[key])}"/>`).join("")}
          <circle class="dot warm" r="4"/>
        </svg>
        <figcaption>Time from publish to done, in multiples of the time one event takes, against the share of time the worker is busy</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Events waiting in the queue over time, in one simulated run">
          <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
          ${[0, 500, 1000].map((t) => `<text class="tick" x="${tx(t)}" y="${H - 8}" text-anchor="middle">${t}</text>`).join("")}
          <g class="levels"></g>
          <path class="curve trace"/>
        </svg>
        <p><button type="button" class="again">Run again</button></p>
        <figcaption>Events in the queue during one run of ${SPAN} service times, with events arriving at random</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-service]");
  const exponential = waits();
  let service = "random";

  function draw() {
    const load = Number(slider.value) / 100;
    const wait = timeInSystem[service](load);
    root
      .querySelectorAll("path[data-service]")
      .forEach((path) =>
        path.setAttribute(
          "class",
          path.dataset.service === service ? "curve warm" : "exact",
        ),
      );
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.service === service),
      ),
    );
    const dot = root.querySelector("circle.dot");
    dot.setAttribute("cx", sx(load));
    dot.setAttribute("cy", sy(wait));
    root.querySelector("output").textContent = `${Math.round(100 * load)}%`;
    const run = simulate(load, serviceTime[service], exponential);
    const { d, top, qy } = trace(run);
    root.querySelector(".trace").setAttribute("d", d);
    root.querySelector(".levels").innerHTML = [0, top / 2, top]
      .map(
        (n) =>
          `<text class="tick" x="${LEFT - 6}" y="${qy(n) + 4}" text-anchor="end">${n}</text>`,
      )
      .join("");
    root.querySelector(".readout").innerHTML =
      `At ${Math.round(100 * load)}% busy, an event takes <b class="warm">${times(wait)} times</b> as long as its own work, ` +
      `on average. In this run the queue reached <b class="warm">${run.peak}</b> events.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      service = button.dataset.service;
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  root.querySelector(".again").addEventListener("click", draw);
  draw();
}
