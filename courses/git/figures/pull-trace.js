const W = 400;
const H = 280;
const TOP = 16;
const ROW = 28;
const INDENT = 22;
const LEFT = 16;
const RIGHT = 384;
const UNPACK_LIMIT = 100;
const BLOCK = 4096;
const LOOSE_BYTES = 72;
const PACK_BYTES = 63;

const STORE = "store";
const ROWS = [
  { depth: 0, name: "git pull" },
  { depth: 1, name: "git fetch" },
  { depth: 2, name: "git upload-pack", remote: true },
  { depth: 3, name: "git pack-objects", remote: true },
  { depth: 2, name: STORE },
  { depth: 2, name: "git rev-list --objects" },
  { depth: 2, name: "git maintenance run --auto" },
  { depth: 1, name: "git merge FETCH_HEAD" },
  { depth: 2, name: "git maintenance run --auto" },
];

const blocks = (bytes) => Math.ceil(bytes / BLOCK);
function size(bytes) {
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  return `${(bytes / 1000).toFixed(bytes < 1e5 ? 1 : 0)} KB`;
}

function storage(objects) {
  if (objects < UNPACK_LIMIT)
    return {
      content: objects * LOOSE_BYTES,
      disk: objects * BLOCK,
      files: objects,
    };
  const pack = 32 + objects * PACK_BYTES;
  const idx = 1072 + objects * 28;
  const rev = 52 + objects * 4;
  return {
    content: pack + idx + rev,
    disk: (blocks(pack) + blocks(idx) + blocks(rev)) * BLOCK,
    files: 3,
  };
}

function row({ depth, name, remote }, index, loose) {
  const x = LEFT + depth * INDENT;
  const y = TOP + index * ROW;
  const stores = name === STORE;
  const cls = stores ? (loose ? "warm" : "cool") : remote ? "exact" : "axis";
  const label = stores
    ? loose
      ? "git unpack-objects"
      : "git index-pack --stdin"
    : name;
  const side = remote
    ? `<text class="tick" x="${RIGHT - 8}" y="${y + 15}" text-anchor="end">server</text>`
    : "";
  return `<rect class="${cls}" x="${x}" y="${y}" width="${RIGHT - x}" height="${ROW - 8}" rx="4"/>
    <text class="tick" x="${x + 8}" y="${y + 15}">${label}</text>${side}`;
}

function readout(objects) {
  const { content, disk, files } = storage(objects);
  if (objects < UNPACK_LIMIT)
    return `${objects} objects is under the limit of ${UNPACK_LIMIT}, so fetch runs <code>unpack-objects</code>. It writes <b class="warm">${files} loose files</b>: about ${size(content)} of compressed content that fills ${size(disk)} of 4 KB disk blocks. Lookups stay fast, and <code>git maintenance</code> packs them once 6,700 loose objects pile up.`;
  return `${objects} objects reaches the limit of ${UNPACK_LIMIT}, so fetch runs <code>index-pack</code>. It keeps the stream as <b class="cool">one pack</b> with its <code>.idx</code> and <code>.rev</code>: about ${size(content)} in ${files} files, ${size(disk)} on disk. Loose, the same objects would take ${objects} files and ${size(objects * BLOCK)}.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The processes a git pull starts, nested under the process that started them">
          <g class="rows"></g>
        </svg>
        <figcaption>The processes <code>GIT_TRACE=1 git pull</code> printed in the trace-a-pull exercise, indented under the process that started them. Over SSH or HTTPS the two server rows run on the server. Sizes are measured at 132 objects and scaled per object</figcaption>
      </figure>
    </div>
    <label>objects received <output data-for="objects"></output>
      <input type="range" data-for="objects" min="1" max="300" value="132" />
    </label>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector('input[data-for="objects"]');

  function draw() {
    const objects = Number(slider.value);
    const loose = objects < UNPACK_LIMIT;
    root.querySelector('output[data-for="objects"]').textContent =
      String(objects);
    root.querySelector(".rows").innerHTML = ROWS.map((item, index) =>
      row(item, index, loose),
    ).join("");
    root.querySelector(".readout").innerHTML = readout(objects);
  }

  slider.addEventListener("input", draw);
  draw();
}
