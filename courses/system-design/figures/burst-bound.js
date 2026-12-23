const LIMIT = 60;
const WINDOW = 60;
const RATE = 1;
const SPAN = 180;
const TOP = 250;
const BUCKETS = [60, 20, 5];
const W = 400;
const H = 280;
const LEFT = 48;
const BOTTOM = 252;
const sx = (t) => LEFT + (t / SPAN) * (W - LEFT - 24);
const sy = (n) => BOTTOM - (n / TOP) * (BOTTOM - 8);
const windowMost = (t) => LIMIT * (Math.floor(t / WINDOW) + 1);
const bucketMost = (size, t) => size + Math.floor(RATE * t);

function stairs() {
  const points = [];
  for (let start = 0; start < SPAN; start += WINDOW) {
    const most = windowMost(start);
    points.push(
      [sx(start), sy(most)],
      [sx(Math.min(start + WINDOW, SPAN)), sy(most)],
    );
  }
  return `M${points.join(" ")}`;
}

const line = (at) => `M${sx(0)} ${sy(at(0))} ${sx(SPAN)} ${sy(at(SPAN))}`;

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Bucket size">
      ${BUCKETS.map((size) => `<button type="button" data-size="${size}">bucket of ${size}</button>`).join("")}
    </div>
    <label>Seconds you watch <output></output>
      <input type="range" min="1" max="${SPAN}" step="1" value="2"></label>
    <div class="plots"><figure>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Most requests one client can send in a span of time, under a fixed window and under a token bucket">
        <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
        ${[0, 60, 120, 180].map((t) => `<text class="tick" x="${sx(t)}" y="${H - 8}" text-anchor="middle">${t} s</text>`).join("")}
        ${[0, 120, 240].map((n) => `<text class="tick" x="${LEFT - 6}" y="${sy(n) + 4}" text-anchor="end">${n}</text>`).join("")}
        <path class="exact" d="${line((t) => RATE * t)}"/>
        <path class="curve warm" d="${stairs()}"/>
        <path class="curve cool bucket"/>
        <circle class="dot warm" r="4"/>
        <circle class="dot cool" r="4"/>
      </svg>
      <figcaption>The most one client can send in any span of that many seconds: a fixed window of ${LIMIT} a minute (orange), a token bucket refilling ${RATE} a second (blue), and the ${RATE} a second both promise (dashed)</figcaption>
    </figure></div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-size]");
  let size = BUCKETS[0];

  function draw() {
    const t = Number(slider.value);
    const fixed = windowMost(t);
    const bucket = bucketMost(size, t);
    root.querySelector(".bucket").setAttribute(
      "d",
      line((s) => size + RATE * s),
    );
    const [warm, cool] = root.querySelectorAll("circle.dot");
    warm.setAttribute("cx", sx(t));
    warm.setAttribute("cy", sy(fixed));
    cool.setAttribute("cx", sx(t));
    cool.setAttribute("cy", sy(bucket));
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.size) === size),
      ),
    );
    root.querySelector("output").textContent = t;
    root.querySelector(".readout").innerHTML =
      `In the worst ${t} second${t === 1 ? "" : "s"}, one client can send <b class="warm">${fixed}</b> through the fixed window ` +
      `and <b class="cool">${bucket}</b> through a bucket of ${size}, against the ${RATE * t} the limit promises.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      size = Number(button.dataset.size);
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
