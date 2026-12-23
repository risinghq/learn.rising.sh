const W = 400;
const H = 280;
const NODES = [
  { path: "", label: "tree /", parent: null, x: 200, y: 76 },
  {
    path: "readme.md",
    label: "readme.md",
    parent: "",
    x: 62,
    y: 132,
    blob: true,
  },
  { path: "src", label: "tree src", parent: "", x: 200, y: 132 },
  { path: "data", label: "tree data", parent: "", x: 334, y: 132 },
  {
    path: "src/run.py",
    label: "run.py",
    parent: "src",
    x: 130,
    y: 188,
    blob: true,
  },
  { path: "src/fit", label: "tree fit", parent: "src", x: 250, y: 188 },
  {
    path: "data/small.csv",
    label: "small.csv",
    parent: "data",
    x: 350,
    y: 188,
    blob: true,
  },
  {
    path: "src/fit/peak.py",
    label: "peak.py",
    parent: "src/fit",
    x: 200,
    y: 244,
    blob: true,
  },
  {
    path: "src/fit/bg.py",
    label: "bg.py",
    parent: "src/fit",
    x: 300,
    y: 244,
    blob: true,
  },
];
const FILES = NODES.filter((node) => node.blob);
const CHANGES = {
  edit: { label: "Edit the content" },
  rename: { label: "Rename, same content" },
};
const NODE_W = 84;
const NODE_H = 26;
const COMMIT = { x: 200, y: 24 };
const PARENT = { x: 62, y: 24 };

const node = (path) => NODES.find((n) => n.path === path);

function ancestors(path) {
  const chain = [];
  let n = node(path).parent;
  while (n !== null) {
    chain.push(n);
    n = node(n).parent;
  }
  return chain;
}

function written(files, change) {
  const fresh = new Set();
  for (const path of files) {
    if (change === "edit") fresh.add(path);
    for (const dir of ancestors(path)) fresh.add(dir);
  }
  return fresh;
}

function box({ x, y }, text, cls) {
  return `<rect class="${cls}" x="${x - NODE_W / 2}" y="${y - NODE_H / 2}" width="${NODE_W}" height="${NODE_H}" rx="${cls.includes("blob") ? 13 : 4}"/>
    <text class="tick" x="${x}" y="${y + 4}" text-anchor="middle">${text}</text>`;
}

const edge = (a, b, cls) =>
  `<path class="${cls}" d="M${a.x} ${a.y + NODE_H / 2}V${(a.y + b.y) / 2}H${b.x}V${b.y - NODE_H / 2}"/>`;

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="What the change does">
      ${Object.entries(CHANGES)
        .map(
          ([key, { label }]) =>
            `<button type="button" data-change="${key}">${label}</button>`,
        )
        .join("")}
    </div>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="The objects of the next commit, with the ones it writes marked">
          <g class="graph"></g>
          ${FILES.map(
            ({ path, x, y }) =>
              `<g class="toggle" tabindex="0" role="button" data-file="${path}" aria-label="Change ${path}"><rect x="${x - NODE_W / 2}" y="${y - NODE_H / 2 - 14}" width="${NODE_W}" height="${NODE_H + 28}"/></g>`,
          ).join("")}
        </svg>
        <figcaption>Tap a file to change it in the next commit. Orange objects are written new; grey ones are the parent's objects, reused by hash</figcaption>
      </figure>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  let change = "edit";
  const files = new Set(["src/fit/peak.py"]);

  function draw() {
    const fresh = written(files, change);
    const cls = (n) =>
      `${fresh.has(n.path) ? "warm" : "axis"}${n.blob ? " blob" : ""}`;
    const graph = [
      edge(COMMIT, node(""), "warm"),
      ...NODES.filter((n) => n.parent !== null).map((n) =>
        edge(node(n.parent), n, fresh.has(n.parent) ? "warm" : "axis"),
      ),
      `<path class="axis" d="M${COMMIT.x - NODE_W / 2} ${COMMIT.y}H${PARENT.x + NODE_W / 2}"/>`,
      box(PARENT, "parent", "axis"),
      box(COMMIT, "commit", "warm"),
      ...NODES.map((n) =>
        box(
          n,
          change === "rename" && files.has(n.path) ? `${n.label}*` : n.label,
          cls(n),
        ),
      ),
    ];
    root.querySelector(".graph").innerHTML = graph.join("");
    for (const button of root.querySelectorAll("[data-file]"))
      button.setAttribute(
        "aria-pressed",
        String(files.has(button.dataset.file)),
      );
    for (const button of root.querySelectorAll("[data-change]"))
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.change === change),
      );

    const total = NODES.length + 1;
    const count = fresh.size + 1;
    const renamed =
      change === "rename" && files.size
        ? ` Each renamed blob is reused: the name lives in the tree, not in the blob.`
        : "";
    root.querySelector(".readout").innerHTML = files.size
      ? `This commit writes <b class="warm">${count}</b> objects and reuses <b class="cool">${total - count}</b> of the snapshot's ${total}.${renamed}`
      : `With no file changed the commit still writes <b class="warm">1</b> object, itself, and points at the parent's root tree.`;
  }

  for (const button of root.querySelectorAll("[data-change]"))
    button.addEventListener("click", () => {
      change = button.dataset.change;
      draw();
    });
  for (const toggle of root.querySelectorAll("[data-file]")) {
    const flip = () => {
      const path = toggle.dataset.file;
      if (files.has(path)) files.delete(path);
      else files.add(path);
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
