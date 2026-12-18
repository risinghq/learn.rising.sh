const PLACEMENTS = [
  { key: "mod", label: "hash mod N", vnodes: 0 },
  { key: "ring1", label: "ring, 1 point", vnodes: 1 },
  { key: "ring100", label: "ring, 100 points", vnodes: 100 },
];
const KEYS = 20000;
const DRAWN = 300;
const TOP = 5;
const W = 400;
const H = 280;
const LEFT = 40;
const BOTTOM = 252;
const CX = W / 2;
const CY = H / 2;
const RADIUS = 110;
const SPACE = 2 ** 32;

function mix(n) {
  let h = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

const keyHash = (i) => mix(Math.imul(i + 1, 0x9e3779b1));
const pointHash = (node, point) =>
  mix(Math.imul(node * 1009 + point + 7, 0x27d4eb2f));
const keyHashes = Array.from({ length: KEYS }, (_, i) => keyHash(i));

function ring(nodes, vnodes) {
  const points = [];
  for (let node = 0; node < nodes; node++) {
    for (let point = 0; point < vnodes; point++)
      points.push([pointHash(node, point), node]);
  }
  return points.toSorted((a, b) => a[0] - b[0]);
}

function ringOwner(points, hash) {
  let lo = 0;
  let hi = points.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid][0] < hash) lo = mid + 1;
    else hi = mid;
  }
  return points[lo % points.length][1];
}

function owners(nodes, vnodes) {
  if (vnodes === 0) return keyHashes.map((hash) => hash % nodes);
  const points = ring(nodes, vnodes);
  return keyHashes.map((hash) => ringOwner(points, hash));
}

const angle = (hash) => (hash / SPACE) * 2 * Math.PI - Math.PI / 2;
const at = (hash, r) => [
  CX + r * Math.cos(angle(hash)),
  CY + r * Math.sin(angle(hash)),
];
const percent = (x) => `${Math.round(100 * x)}%`;

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="How a key finds its node">
      ${PLACEMENTS.map(({ key, label }) => `<button type="button" data-placement="${key}">${label}</button>`).join("")}
    </div>
    <label>Nodes after adding one <output></output>
      <input type="range" min="2" max="16" step="1" value="5"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Keys placed around a circle by their hash, marked where they moved when one node was added">
          <circle class="axis" cx="${CX}" cy="${CY}" r="${RADIUS}"/>
          <g class="marks"></g>
          <g class="keys"></g>
        </svg>
        <figcaption>${DRAWN} keys around the circle at their hash. Orange keys changed node when the last node was added; ticks are the points each node owns on the ring</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of the keys each node holds, against its fair share">
          <path class="axis" d="M${LEFT} ${BOTTOM}H${W}M${LEFT} 0V${BOTTOM}"/>
          ${[0, 1, 2, 3, 4, 5].map((n) => `<text class="tick" x="${LEFT - 6}" y="${BOTTOM - (n / TOP) * (BOTTOM - 8) + 4}" text-anchor="end">${n}×</text>`).join("")}
          <g class="bars"></g>
          <path class="exact" d="M${LEFT} ${BOTTOM - (BOTTOM - 8) / TOP}H${W}"/>
        </svg>
        <figcaption>Keys on each node as a multiple of the fair share, one bar per node, with the fair share dashed</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-placement]");
  let placement = PLACEMENTS[0];

  function draw() {
    const nodes = Number(slider.value);
    const before = owners(nodes - 1, placement.vnodes);
    const after = owners(nodes, placement.vnodes);
    const moved = after.filter((owner, i) => owner !== before[i]).length / KEYS;
    const counts = Array.from({ length: nodes }, () => 0);
    for (const owner of after) counts[owner]++;
    const fullest = (Math.max(...counts) * nodes) / KEYS;

    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.placement === placement.key),
      ),
    );
    root.querySelector("output").textContent = `${nodes - 1} → ${nodes}`;
    root.querySelector(".keys").innerHTML = keyHashes
      .slice(0, DRAWN)
      .map((hash, i) => {
        const [x, y] = at(hash, RADIUS - 12);
        return after[i] === before[i]
          ? `<circle class="dot" cx="${x}" cy="${y}" r="2" opacity="0.35"/>`
          : `<circle class="dot warm" cx="${x}" cy="${y}" r="2.5"/>`;
      })
      .join("");
    const marks =
      placement.vnodes === 0 ? [] : ring(nodes, Math.min(placement.vnodes, 20));
    root.querySelector(".marks").innerHTML = marks
      .map(([hash, node]) => {
        const [x1, y1] = at(hash, RADIUS - 4);
        const [x2, y2] = at(hash, RADIUS + 6);
        return `<line class="${node === nodes - 1 ? "warm" : "curve"}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      })
      .join("");
    const slot = (W - LEFT - 16) / nodes;
    root.querySelector(".bars").innerHTML = counts
      .map((count, node) => {
        const height =
          (Math.min((count * nodes) / KEYS, TOP) / TOP) * (BOTTOM - 8);
        return `<rect class="area" x="${LEFT + node * slot + slot * 0.15}" y="${BOTTOM - height}" width="${slot * 0.7}" height="${height}"/>`;
      })
      .join("");
    root.querySelector(".readout").innerHTML =
      `Going from ${nodes - 1} to ${nodes} nodes moves <b class="warm">${percent(moved)}</b> of the keys; ` +
      `the least that must move is ${percent(1 / nodes)}. The fullest node holds <b class="cool">${fullest.toFixed(2)}×</b> its fair share.`;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      placement = PLACEMENTS.find(
        ({ key }) => key === button.dataset.placement,
      );
      draw();
    }),
  );
  slider.addEventListener("input", draw);
  draw();
}
