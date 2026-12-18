const W = 560;
const H = 260;
const LEFT = 44;
const RIGHT = 16;
const TOP = 12;
const BOTTOM = 222;
const M = 60;
const MARK = 20;

const x = (m) => LEFT + (m / M) * (W - LEFT - RIGHT);
const y = (e) => BOTTOM - e * (BOTTOM - TOP);

const coherent = (m, eps) => Math.sin((m * eps) / 2) ** 2;

function twirled(m, eps) {
  const p = Math.sin(eps / 2) ** 2;
  return (1 - (1 - 2 * p) ** m) / 2;
}

function path(error, eps) {
  return (
    "M" +
    Array.from({ length: M + 1 }, (_, m) => `${x(m)} ${y(error(m, eps))}`).join(
      " ",
    )
  );
}

const percent = (e) => `${(100 * e).toFixed(e < 0.1 ? 1 : 0)}%`;

export default function mount(root) {
  root.innerHTML = `
    <label>Over-rotation per CNOT <output data-for="eps"></output>
      <input type="range" data-for="eps" min="0.02" max="0.15" step="0.01" value="0.1" />
    </label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Error against the number of CNOTs for a coherent over-rotation and for its twirled average">
          <path class="axis" d="M${LEFT} ${BOTTOM}H${W - RIGHT}M${LEFT} ${TOP}V${BOTTOM}"/>
          ${[0, 10, 20, 30, 40, 50, 60].map((m) => `<text class="tick" x="${x(m)}" y="${BOTTOM + 16}" text-anchor="middle">${m}</text>`).join("")}
          ${[0, 0.5, 1].map((e) => `<text class="tick" x="${LEFT - 6}" y="${y(e) + 4}" text-anchor="end">${e * 100}%</text>`).join("")}
          <text class="tick" x="${(LEFT + W - RIGHT) / 2}" y="${H - 6}" text-anchor="middle">CNOTs</text>
          <path class="exact" d="M${x(MARK)} ${TOP}V${BOTTOM}"/>
          <path class="curve warm coherent"/>
          <path class="curve cool twirled"/>
          <circle class="dot warm" r="4"/>
          <circle class="dot cool" r="4"/>
        </svg>
        <figcaption>Chance of measuring anything but <code>00</code> after <i>m</i> noisy CNOTs: the coherent over-rotation (orange) and its twirled average (blue)</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="eps"]');

  function draw() {
    const eps = Number(slider.value);
    const c = coherent(MARK, eps);
    const t = twirled(MARK, eps);
    root.querySelector('output[data-for="eps"]').textContent =
      `${eps.toFixed(2)} rad`;
    root.querySelector(".coherent").setAttribute("d", path(coherent, eps));
    root.querySelector(".twirled").setAttribute("d", path(twirled, eps));
    const [warmDot, coolDot] = root.querySelectorAll("circle");
    warmDot.setAttribute("cx", x(MARK));
    warmDot.setAttribute("cy", y(c));
    coolDot.setAttribute("cx", x(MARK));
    coolDot.setAttribute("cy", y(t));
    root.querySelector(".readout").innerHTML =
      `After ${MARK} CNOTs the coherent error is <b class="warm">${percent(c)}</b> and the twirled error is <b class="cool">${percent(t)}</b>, ` +
      `${(c / t).toFixed(1)} times smaller. The coherent curve falls back when the angles add up to a full turn; a real device's drift never lines up that neatly.`;
  }

  slider.addEventListener("input", draw);
  draw();
}
