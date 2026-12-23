const W = 400;
const H = 280;
const R = 14;
const COMMITS = {
  A: { x: 50, y: 210, parents: [] },
  B: { x: 120, y: 210, parents: ["A"] },
  C: { x: 190, y: 210, parents: ["B"] },
  D: { x: 260, y: 210, parents: ["C"] },
  E: { x: 190, y: 130, parents: ["B"] },
  F: { x: 260, y: 130, parents: ["E"] },
  I: { x: 352, y: 210, parents: ["D"] },
  W: { x: 352, y: 130, parents: ["D", "I"] },
};
const REFS = [
  { key: "main", label: "main", x: 260, y: 258, to: "D", fixed: true },
  { key: "feature", label: "feature", x: 260, y: 62, to: "F" },
  {
    key: "reflog",
    label: "HEAD reflog",
    x: 120,
    y: 62,
    to: "F",
    weak: true,
    wide: 96,
  },
  { key: "stash", label: "stash", x: 352, y: 62, to: "W" },
];
const REF_W = 78;
const REF_H = 26;
const widthOf = (ref) => ref.wide ?? REF_W;

function reach(refs) {
  const seen = new Set();
  const stack = REFS.filter((ref) => refs.has(ref.key)).map((ref) => ref.to);
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...COMMITS[id].parents);
  }
  return seen;
}

function classify(refs) {
  const reachable = reach(refs);
  const lost = Object.keys(COMMITS).filter((id) => !reachable.has(id));
  const pointed = new Set(lost.flatMap((id) => COMMITS[id].parents));
  const dangling = lost.filter((id) => !pointed.has(id));
  return { reachable, lost, dangling };
}

function ending(from, to, gap) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return { x: to.x - (dx / length) * gap, y: to.y - (dy / length) * gap };
}

function edges() {
  return Object.values(COMMITS)
    .flatMap((child) =>
      child.parents.map((id) => {
        const parent = COMMITS[id];
        const a = ending(parent, child, R);
        const b = ending(child, parent, R);
        return `<line class="axis" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
      }),
    )
    .join("");
}

function commits({ reachable, dangling }) {
  return Object.entries(COMMITS)
    .map(([id, { x, y }]) => {
      const cls = reachable.has(id)
        ? "cool"
        : dangling.includes(id)
          ? "warm"
          : "exact";
      return `<circle class="${cls}" cx="${x}" cy="${y}" r="${R}"/>
        <text class="tick" x="${x}" y="${y + 4}" text-anchor="middle">${id}</text>`;
    })
    .join("");
}

function refBox(ref, alive) {
  const target = COMMITS[ref.to];
  const from = {
    x: ref.x,
    y: ref.y + (ref.y < target.y ? REF_H / 2 : -REF_H / 2),
  };
  const end = ending(from, target, R + 3);
  const cls = alive ? (ref.weak ? "exact" : "cool") : "axis";
  const arrow = alive
    ? `<line class="${cls}" x1="${from.x}" y1="${from.y}" x2="${end.x}" y2="${end.y}"/>`
    : "";
  const strike = alive ? "" : ` text-decoration="line-through"`;
  return `${arrow}<rect class="${cls}" x="${ref.x - widthOf(ref) / 2}" y="${ref.y - REF_H / 2}" width="${widthOf(ref)}" height="${REF_H}" rx="4"/>
    <text class="tick" x="${ref.x}" y="${ref.y + 4}" text-anchor="middle"${strike}>${ref.label}</text>`;
}

const list = (ids) => ids.join(", ");

function readout(refs, { lost, dangling }) {
  if (!lost.length) {
    const kept =
      refs.has("reflog") && !refs.has("feature")
        ? ` The reflog of <code>HEAD</code> still reaches E and F, because you once had <code>feature</code> checked out. It keeps them until its entries expire, after 30 days by default.`
        : "";
    return `<code>git fsck</code> finds nothing lost: every commit is reachable.${kept}`;
  }
  const hanging = lost.filter((id) => !dangling.includes(id));
  const below = hanging.length
    ? ` ${list(hanging)} ${hanging.length === 1 ? "is" : "are"} lost too, but ${hanging.length === 1 ? "a lost commit points" : "lost commits point"} to ${hanging.length === 1 ? "it" : "them"}.`
    : "";
  return `<code>git fsck --unreachable</code> lists <b class="warm">${lost.length}</b> commits: ${list(lost)}. Plain <code>git fsck</code> lists <b class="warm">${dangling.length}</b> dangling: ${list(dangling)}.${below} Start from the dangling ones; the rest hang from them.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="A commit graph with the refs that keep each commit reachable">
          <g class="graph"></g>
          ${REFS.filter((ref) => !ref.fixed)
            .map(
              (ref) =>
                `<g class="toggle" tabindex="0" role="button" data-ref="${ref.key}" aria-label="Delete ${ref.label}"><rect x="${ref.x - widthOf(ref) / 2 - 4}" y="${ref.y - REF_H / 2 - 14}" width="${widthOf(ref) + 8}" height="${REF_H + 28}"/></g>`,
            )
            .join("")}
        </svg>
        <figcaption>Tap a ref to delete it. Blue commits are reachable, dashed ones are unreachable with a lost commit pointing to them, and orange ones are dangling. I and W are the two commits of the stash: the index and the working tree</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const refs = new Set(REFS.map((ref) => ref.key));

  function draw() {
    const state = classify(refs);
    root.querySelector(".graph").innerHTML = [
      edges(),
      commits(state),
      ...REFS.map((ref) => refBox(ref, refs.has(ref.key))),
    ].join("");
    for (const toggle of root.querySelectorAll("[data-ref]"))
      toggle.setAttribute(
        "aria-pressed",
        String(!refs.has(toggle.dataset.ref)),
      );
    root.querySelector(".readout").innerHTML = readout(refs, state);
  }

  for (const toggle of root.querySelectorAll("[data-ref]")) {
    const flip = () => {
      const key = toggle.dataset.ref;
      if (refs.has(key)) refs.delete(key);
      else refs.add(key);
      draw();
    };
    toggle.addEventListener("click", flip);
    toggle.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      flip();
    });
  }
  draw();
}
