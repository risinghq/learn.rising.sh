const KEYS = 1_000_000;
const READS = 4000;
const EXPONENTS = [0.8, 1, 1.2];
const STEPS = 240;
const TICKS = [
  [0, "1"],
  [2, "100"],
  [4, "10k"],
  [6, "1M"],
];
const W = 400;
const H = 280;
const LEFT = 48;
const BOTTOM = 252;
const sx = (logK) => LEFT + (logK / 6) * (W - LEFT - 24);
const sy = (share) => BOTTOM - share * (BOTTOM - 8);
const percent = (share) => `${Math.round(100 * share)}%`;
const share = (value) =>
  Number(value.toPrecision(2)).toLocaleString("en-US", {
    maximumSignificantDigits: 2,
  });
const count = (value) => Math.round(value).toLocaleString("en-US");

function hitRates(exponent) {
  const rates = new Float64Array(STEPS + 1);
  let total = 0;
  let step = 0;
  for (let rank = 1; rank <= KEYS; rank++) {
    total += rank ** -exponent;
    while (step <= STEPS && Math.round(10 ** ((6 * step) / STEPS)) === rank) {
      rates[step] = total;
      step++;
    }
  }
  return rates.map((sum) => sum / total);
}

function curve(rates) {
  const points = new Map();
  rates.forEach((rate, step) =>
    points.set(Math.round(10 ** ((6 * step) / STEPS)), rate),
  );
  return `M${Array.from(points, ([rank, rate]) => [sx(Math.log10(rank)), sy(rate)]).join(" ")}`;
}

export default function mount(root) {
  const rates = new Map(EXPONENTS.map((s) => [s, hitRates(s)]));
  root.innerHTML = `
    <div class="modes" role="group" aria-label="How skewed the reads are">
      ${EXPONENTS.map((s) => `<button type="button" data-exponent="${s}">s = ${s}</button>`).join("")}
    </div>
    <label>Links in the cache <output></output>
      <input type="range" min="0" max="${STEPS}" step="1" value="${(4 * STEPS) / 6}"></label>
    <div class="plots"><figure>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of reads the cache answers, against how many of a million links it holds">
        <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
        ${TICKS.map(([e, label]) => `<text class="tick" x="${sx(e)}" y="${H - 8}" text-anchor="middle">${label}</text>`).join("")}
        ${[0, 0.5, 1].map((s) => `<text class="tick" x="${LEFT - 6}" y="${sy(s) + 4}" text-anchor="end">${100 * s}%</text>`).join("")}
        ${EXPONENTS.map((s) => `<path data-exponent="${s}" d="${curve(rates.get(s))}"/>`).join("")}
        <circle class="dot warm" r="4"/>
      </svg>
      <figcaption>Hit rate of a cache that holds the most-read links, against its size, for a million links whose reads fall off as 1/rankˢ</figcaption>
    </figure></div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-exponent]");
  let exponent = 1;

  function draw() {
    const step = Number(slider.value);
    const size = Math.round(10 ** ((6 * step) / STEPS));
    const hit = rates.get(exponent)[step];
    root
      .querySelectorAll("path[data-exponent]")
      .forEach((path) =>
        path.setAttribute(
          "class",
          Number(path.dataset.exponent) === exponent ? "curve warm" : "exact",
        ),
      );
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.exponent) === exponent),
      ),
    );
    const dot = root.querySelector("circle.dot");
    dot.setAttribute("cx", sx((6 * step) / STEPS));
    dot.setAttribute("cy", sy(hit));
    root.querySelector("output").textContent = count(size);
    root.querySelector(".readout").innerHTML =
      `Holding ${count(size)} links, ${share((100 * size) / KEYS)}% of them, the cache answers <b class="warm">${percent(hit)}</b> of reads. ` +
      `Of ${count(READS)} reads a second, the database sees <b class="warm">${count(READS * (1 - hit))}</b>.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      exponent = Number(button.dataset.exponent);
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
