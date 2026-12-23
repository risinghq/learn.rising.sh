const W = 400;
const H = 280;
const LINES = [
  { base: "tol = 1e-6", main: "tol = 1e-8", branch: "tol = 1e-9" },
  { base: "iter = 100", main: "iter = 200", branch: "iter = 500" },
  { base: "fit = lm", main: "fit = trf", branch: "fit = trf" },
  { base: "unit = eV", main: "unit = meV", branch: "unit = K" },
];
const SIDES = ["main", "branch"];
const COLUMNS = [
  { key: "base", label: "merge base", x: 52 },
  { key: "main", label: "main", x: 148 },
  { key: "branch", label: "branch", x: 244 },
  { key: "result", label: "merged", x: 340 },
];
const TOP = 62;
const ROW = 56;
const CELL_W = 90;
const CELL_H = 34;
const ROW_W = 96;

const columnX = (key) => COLUMNS.find((column) => column.key === key).x;

function merge(line, edits) {
  const main = edits.main ? line.main : line.base;
  const branch = edits.branch ? line.branch : line.base;
  if (main === branch)
    return { text: main, state: main === line.base ? "base" : "both" };
  if (!edits.branch) return { text: main, state: "main" };
  if (!edits.main) return { text: branch, state: "branch" };
  return { text: "conflict", state: "conflict" };
}

const CELL_CLASS = {
  base: "axis",
  main: "cool",
  branch: "warm",
  both: "curve",
  conflict: "exact",
};

function cell(x, y, text, cls) {
  return `<rect class="${cls}" x="${x - CELL_W / 2}" y="${y - CELL_H / 2}" width="${CELL_W}" height="${CELL_H}" rx="4"/>
    <text class="tick" x="${x}" y="${y + 5}" text-anchor="middle">${text}</text>`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Each line of the file in the merge base, on main, on the branch and after the merge">
          ${COLUMNS.map(({ label, x }) => `<text class="tick" x="${x}" y="${TOP - 30}" text-anchor="middle">${label}</text>`).join("")}
          <g class="rows"></g>
          ${SIDES.map((side) =>
            LINES.map(
              (_, i) =>
                `<g class="toggle" tabindex="0" role="button" data-side="${side}" data-line="${i}" aria-label="${side} edits line ${i + 1}"><rect x="${columnX(side) - ROW_W / 2}" y="${TOP + i * ROW - ROW / 2}" width="${ROW_W}" height="${ROW}"/></g>`,
            ).join(""),
          ).join("")}
        </svg>
        <figcaption>Tap a line on main or on the branch to edit it or undo the edit. A three-way merge compares each side with the merge base, not with each other</figcaption>
      </figure>
    </div>
    <label>branch commits that edit a conflicted line <output></output>
      <input type="range" min="1" max="10" value="5" />
    </label>
    <p class="readout" aria-live="polite"></p>`;

  const edits = LINES.map((_, i) => ({ main: i !== 1, branch: i !== 3 }));
  const slider = root.querySelector("input");

  function draw() {
    const merged = LINES.map((line, i) => merge(line, edits[i]));
    root.querySelector(".rows").innerHTML = LINES.map((line, i) => {
      const y = TOP + i * ROW;
      return [
        cell(COLUMNS[0].x, y, line.base, "axis"),
        cell(
          COLUMNS[1].x,
          y,
          edits[i].main ? line.main : line.base,
          edits[i].main ? "cool" : "axis",
        ),
        cell(
          COLUMNS[2].x,
          y,
          edits[i].branch ? line.branch : line.base,
          edits[i].branch ? "warm" : "axis",
        ),
        cell(COLUMNS[3].x, y, merged[i].text, CELL_CLASS[merged[i].state]),
      ].join("");
    }).join("");
    for (const button of root.querySelectorAll("[data-side]"))
      button.setAttribute(
        "aria-pressed",
        String(edits[button.dataset.line][button.dataset.side]),
      );

    const conflicts = merged.filter((m) => m.state === "conflict").length;
    const commits = Number(slider.value);
    root.querySelector("output").textContent = commits;
    const stops = conflicts
      ? `<code>git merge</code> stops <b class="warm">once</b> for ${conflicts} conflicting line${conflicts > 1 ? "s" : ""}. <code>git rebase</code> replays the branch one commit at a time, so a fix that combines both sides stops up to <b class="warm">${commits}</b> times, once per commit that edits a conflicted line.`
      : `No line changed differently on both sides, so <code>git merge</code> and <code>git rebase</code> both finish without stopping.`;
    root.querySelector(".readout").innerHTML = stops;
  }

  for (const toggle of root.querySelectorAll(".toggle")) {
    const flip = () => {
      const line = edits[toggle.dataset.line];
      line[toggle.dataset.side] = !line[toggle.dataset.side];
      draw();
    };
    toggle.addEventListener("click", flip);
    toggle.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      flip();
    });
  }
  slider.addEventListener("input", draw);
  draw();
}
