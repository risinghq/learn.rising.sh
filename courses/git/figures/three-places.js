const W = 400;
const H = 280;
const PLACES = [
  { key: "work", label: "working tree", x: 70 },
  { key: "index", label: "index", x: 200 },
  { key: "head", label: "HEAD", x: 330 },
];
const BOX_Y = 44;
const BOX_W = 100;
const BOX_H = 48;
const ARROW_Y = 118;
const BLOB_Y = 186;
const COMMIT_Y = 240;

const COMMANDS = [
  { key: "edit", label: "edit fit.py" },
  { key: "add", label: "git add fit.py" },
  { key: "commit", label: "git commit" },
  { key: "restore", label: "git restore fit.py" },
  { key: "unstage", label: "git restore --staged fit.py" },
  { key: "soft", label: "git reset --soft HEAD~" },
  { key: "hard", label: "git reset --hard" },
];

const start = () => ({
  work: 1,
  index: 1,
  head: 1,
  chain: [1],
  dropped: [],
  blobs: [1],
  next: 2,
  moves: [],
  changed: [],
  note: "",
});

const placeX = (key) => PLACES.find((place) => place.key === key).x;

function overwrite(state, place, version) {
  const old = state[place];
  if (old === version) return "";
  state[place] = version;
  if (place !== "work" || state.blobs.includes(old)) return "";
  return `v${old} was never added, so no object holds it. <b class="warm">It is gone</b>; no git command brings it back.`;
}

function run(state, key) {
  const s = structuredClone(state);
  s.moves = [];
  s.note = "";
  if (key === "edit") {
    s.work = s.next++;
    s.note = `You saved v${s.work}. Only the working tree has it.`;
  } else if (key === "add") {
    s.index = s.work;
    if (!s.blobs.includes(s.work)) s.blobs.push(s.work);
    s.moves = [["work", "index"]];
    s.note = `git add wrote v${s.work} as a blob in .git/objects and pointed the index at it.`;
  } else if (key === "commit") {
    if (s.index === s.head) {
      s.note = `The index matches HEAD: <b class="warm">nothing to commit</b>. An edit that was not added does not count.`;
    } else {
      s.chain.push(s.index);
      s.head = s.index;
      s.moves = [["index", "head"]];
      s.note = `The commit stores the index as it is. Your working tree played no part.`;
    }
  } else if (key === "restore") {
    s.moves = [["index", "work"]];
    s.note =
      overwrite(s, "work", s.index) ||
      `The working tree now matches the index again.`;
  } else if (key === "unstage") {
    s.index = s.head;
    s.moves = [["head", "index"]];
    s.note = `The index matches HEAD again. Your file on disk did not change.`;
  } else if (key === "soft") {
    if (s.chain.length === 1) {
      s.note = `HEAD has no parent here.`;
    } else {
      s.dropped.push(s.chain.pop());
      s.head = s.chain.at(-1);
      s.note = `HEAD moved back one commit. The index and the working tree kept their versions, so the change now shows as staged. The old commit still sits in the reflog.`;
    }
  } else if (key === "hard") {
    s.moves = [
      ["head", "index"],
      ["head", "work"],
    ];
    s.index = s.head;
    s.note =
      overwrite(s, "work", s.head) ||
      `The index and the working tree match HEAD.`;
  }
  s.changed = PLACES.map((place) => place.key).filter(
    (place) => s[place] !== state[place],
  );
  return s;
}

function status({ work, index, head }) {
  const lines = [];
  if (index !== head) lines.push("Changes to be committed: fit.py");
  if (work !== index) lines.push("Changes not staged for commit: fit.py");
  return lines.length ? lines : ["nothing to commit, working tree clean"];
}

function arrow([from, to], k) {
  const x1 = placeX(from) + (k ? 8 : 0);
  const x2 = placeX(to);
  const bottom = BOX_Y + BOX_H;
  const y = ARROW_Y + k * 16;
  return `<path class="warm" d="M${x1} ${bottom}V${y}H${x2}V${bottom + 3}"/>
    <path class="warm" d="M${x2 - 5} ${bottom + 11}L${x2} ${bottom + 3}L${x2 + 5} ${bottom + 11}"/>`;
}

function chip(x, y, text, cls) {
  return `<rect class="${cls}" x="${x - 17}" y="${y - 13}" width="34" height="20" rx="4"/>
    <text class="tick" x="${x}" y="${y + 2}" text-anchor="middle">${text}</text>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Commands">
      ${COMMANDS.map(({ key, label }) => `<button type="button" data-command="${key}">${label}</button>`).join("")}
      <button type="button" data-command="reset">start over</button>
    </div>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The version of fit.py in the working tree, the index and HEAD, with the blobs and commits git stored">
          ${PLACES.map(({ label, x }) => `<text class="tick" x="${x}" y="30" text-anchor="middle">${label}</text>`).join("")}
          <g class="boxes"></g>
          <g class="moves"></g>
          <text class="tick" x="10" y="${BLOB_Y - 26}">blobs in .git/objects</text>
          <g class="blobs"></g>
          <text class="tick" x="10" y="${COMMIT_Y - 26}">commits</text>
          <g class="commits"></g>
        </svg>
        <figcaption>Which version of fit.py each place holds. Orange marks what the last command changed and the copy it made</figcaption>
      </figure>
    </div>
    <ol class="log"></ol>
    <dl class="screen"><div><dt>git status</dt><dd class="status"></dd></div></dl>
    <p class="readout" aria-live="polite"></p>`;

  let state = start();
  let history = [];

  function draw() {
    root.querySelector(".boxes").innerHTML = PLACES.map(({ key, x }) => {
      return `<rect class="${state.changed.includes(key) ? "warm" : "curve"}" x="${x - BOX_W / 2}" y="${BOX_Y}" width="${BOX_W}" height="${BOX_H}" rx="6"/>
        <text class="tick" x="${x}" y="${BOX_Y + 20}" text-anchor="middle">fit.py</text>
        <text class="tick" x="${x}" y="${BOX_Y + 38}" text-anchor="middle">v${state[key]}</text>`;
    }).join("");
    root.querySelector(".moves").innerHTML = state.moves.map(arrow).join("");
    root.querySelector(".blobs").innerHTML = state.blobs
      .map((v, i) => chip(30 + i * 42, BLOB_Y, `v${v}`, "area"))
      .join("");
    const commits = [
      ...state.chain.map((v) => [v, "curve"]),
      ...state.dropped.map((v) => [v, "exact"]),
    ];
    root.querySelector(".commits").innerHTML = commits
      .map(([v, cls], i) => chip(30 + i * 42, COMMIT_Y, `v${v}`, cls))
      .join("");
    const log = root.querySelector(".log");
    log.style.counterReset = `step ${Math.max(0, history.length - 4)}`;
    log.innerHTML = history
      .slice(-4)
      .map(
        (label, k, shown) =>
          `<li${k === shown.length - 1 ? ' aria-current="step"' : ' data-state="applied"'}><code>${label}</code></li>`,
      )
      .join("");
    const dd = root.querySelector(".status");
    dd.textContent = status(state).join(" · ");
    root.querySelector(".readout").innerHTML =
      state.note ||
      `fit.py is committed as v1. Edit it, then move the new version with the commands above.`;
  }

  for (const button of root.querySelectorAll("button[data-command]")) {
    button.addEventListener("click", () => {
      const key = button.dataset.command;
      if (key === "reset") {
        state = start();
        history = [];
      } else {
        state = run(state, key);
        history.push(button.textContent);
      }
      draw();
    });
  }
  draw();
}
