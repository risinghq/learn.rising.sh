const LENGTHS = [5, 6, 7, 8];
const LOW = 6;
const HIGH = 10;
const FLOOR = -8;
const W = 400;
const H = 280;
const LEFT = 48;
const BOTTOM = 252;
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sx = (logN) => LEFT + ((logN - LOW) / (HIGH - LOW)) * (W - LEFT - 40);
const sy = (logP) => BOTTOM - ((logP - FLOOR) / -FLOOR) * (BOTTOM - 8);
const logSpace = (length) => length * Math.log10(62);
const chance = (logN, length) => Math.min(0, logN - logSpace(length));
const power = (exponent) =>
  [...String(exponent)].map((digit) => SUPERSCRIPT[Number(digit)]).join("");

function scientific(value) {
  if (value < 1000) return value.toFixed(value < 10 ? 1 : 0);
  const rounded = Number(value.toPrecision(2));
  const exponent = Math.floor(Math.log10(rounded));
  return `${(rounded / 10 ** exponent).toFixed(1)} × 10${power(exponent)}`;
}

function odds(fraction) {
  return fraction >= 0.1
    ? `${Math.round(100 * fraction)}% of new codes are taken`
    : `1 new code in ${scientific(1 / fraction)} is taken`;
}

function line(length) {
  const points = [];
  for (let logN = LOW; logN <= HIGH + 1e-9; logN += 0.05) {
    const logP = chance(logN, length);
    if (logP >= FLOOR) points.push([sx(logN), sy(logP)]);
  }
  return `M${points.join(" ")}`;
}

function retries(links, space) {
  const fill = links / space;
  return space * -Math.log1p(-fill) - links;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Characters per code">
      ${LENGTHS.map((length) => `<button type="button" data-length="${length}">${length} characters</button>`).join("")}
    </div>
    <label>Links stored <output></output>
      <input type="range" min="${LOW}" max="${HIGH}" step="0.02" value="${Math.log10(6e9)}"></label>
    <div class="plots"><figure>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Chance that a new random code is taken, against the number of links stored, for each code length">
        <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
        ${[6, 7, 8, 9, 10].map((e) => `<text class="tick" x="${sx(e)}" y="${H - 8}" text-anchor="middle">10${power(e)}</text>`).join("")}
        ${[0, -2, -4, -6, -8].map((e) => `<text class="tick" x="${LEFT - 6}" y="${sy(e) + 4}" text-anchor="end">${e === 0 ? "1" : `10⁻${power(-e)}`}</text>`).join("")}
        ${LENGTHS.map((length) => `<path data-line="${length}" d="${line(length)}"/>`).join("")}
        ${LENGTHS.map((length) => `<text class="tick" x="${sx(HIGH) + 6}" y="${sy(Math.max(FLOOR, chance(HIGH, length))) + 4}">${length}</text>`).join("")}
        <circle class="dot warm" r="4"/>
      </svg>
      <figcaption>Chance that the next random code is already taken, against the links stored, one line per code length</figcaption>
    </figure></div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-length]");
  let length = 6;

  function draw() {
    const logN = Number(slider.value);
    const links = 10 ** logN;
    const space = 62 ** length;
    const fill = links / space;
    root.querySelectorAll("path[data-line]").forEach((path) => {
      path.setAttribute(
        "class",
        Number(path.dataset.line) === length ? "curve warm" : "exact",
      );
    });
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.length) === length),
      ),
    );
    const dot = root.querySelector("circle.dot");
    dot.setAttribute("cx", sx(logN));
    dot.setAttribute("cy", sy(Math.max(FLOOR, chance(logN, length))));
    root.querySelector("output").textContent = scientific(links);
    const size = `62${power(length)} ≈ ${scientific(space)} codes`;
    root.querySelector(".readout").innerHTML =
      fill >= 1
        ? `${size}. ${scientific(links)} links do not fit: <b class="warm">every insert fails</b> once the space is full.`
        : `${size}. With ${scientific(links)} stored, <b class="warm">${odds(fill)}</b>, ` +
          `and creating them all cost about <b class="warm">${scientific(retries(links, space))} retries</b>.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      length = Number(button.dataset.length);
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
