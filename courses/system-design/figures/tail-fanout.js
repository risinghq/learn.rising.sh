const MAX = 100;
const COLS = 10;
const SHARES = [
  { p: 0.001, label: "1 in 1,000" },
  { p: 0.01, label: "1 in 100" },
  { p: 0.05, label: "1 in 20" },
];
const W = 400;
const H = 280;
const LEFT = 48;
const BOTTOM = 252;
const sx = (n) => LEFT + ((n - 1) / (MAX - 1)) * (W - LEFT - 24);
const sy = (share) => BOTTOM - share * (BOTTOM - 8);
const slowShare = (p, n) => 1 - (1 - p) ** n;
const percent = (share) => `${(100 * share).toFixed(share < 0.1 ? 1 : 0)}%`;

function curve(p) {
  const points = Array.from({ length: MAX }, (_, i) => [
    sx(i + 1),
    sy(slowShare(p, i + 1)),
  ]);
  return `M${points.join(" ")}`;
}

/** Rolls from a fixed seed: every figure must open on the same picture. */
function dice() {
  let state = 7;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const draws = (roll) => Array.from({ length: MAX }, roll);

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="How often one call is slow">
      ${SHARES.map(({ label }, i) => `<button type="button" data-share="${i}">${label}</button>`).join("")}
    </div>
    <label>Calls per request <output></output>
      <input type="range" min="1" max="${MAX}" step="1" value="20"></label>
    <div class="plots">
      <figure>
        <ol class="cells" style="--cols: ${COLS}; --cell: 1.75rem" aria-hidden="true"></ol>
        <p><button type="button" class="again">Send another request</button></p>
        <figcaption>One request. Each square is a call it waits for; orange calls were slow.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of requests that wait on a slow call, against the number of calls">
          <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
          ${[1, 25, 50, 75, 100].map((n) => `<text class="tick" x="${sx(n)}" y="${H - 8}" text-anchor="middle">${n}</text>`).join("")}
          ${[0, 0.5, 1].map((s) => `<text class="tick" x="${LEFT - 6}" y="${sy(s) + 4}" text-anchor="end">${100 * s}%</text>`).join("")}
          <path class="curve"/>
          <circle class="dot warm" r="4"/>
        </svg>
        <figcaption>Share of requests with at least one slow call, 1 − (1 − p)ⁿ, against the calls per request n</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-share]");
  const cells = root.querySelector(".cells");
  let share = SHARES[1];
  const roll = dice();
  let rolls = draws(roll);

  function draw() {
    const n = Number(slider.value);
    const expected = slowShare(share.p, n);
    const calls = rolls.slice(0, n).map((rolled) => rolled < share.p);
    const slow = calls.filter(Boolean).length;
    cells.innerHTML = calls
      .map((hit) => `<li${hit ? ' data-state="warm"' : ""}></li>`)
      .join("");
    root.querySelector(".curve").setAttribute("d", curve(share.p));
    const dot = root.querySelector("circle.dot");
    dot.setAttribute("cx", sx(n));
    dot.setAttribute("cy", sy(expected));
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(SHARES[Number(button.dataset.share)] === share),
      ),
    );
    root.querySelector("output").textContent = n;
    const verdict =
      slow === 0
        ? "This one was fast."
        : `This one waited on <b class="warm">${slow} slow call${slow === 1 ? "" : "s"}</b>, so it was slow.`;
    root.querySelector(".readout").innerHTML =
      `${verdict} Over many requests, <b class="warm">${percent(expected)}</b> wait on at least one slow call, ` +
      `against ${percent(share.p)} for one call.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      share = SHARES[Number(button.dataset.share)];
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  root.querySelector(".again").addEventListener("click", () => {
    rolls = draws(roll);
    draw();
  });
  draw();
}
