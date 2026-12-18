const REQUESTS = [
  { id: 1, name: "Ada", start: 0, land: 1500 },
  { id: 2, name: "Grace", start: 300, land: 700 },
  { id: 3, name: "Linus", start: 600, land: 1100 },
];
const END = 1800;
const LATEST = REQUESTS.at(-1);

const MODES = {
  raw: { label: "No cleanup", ignores: () => false },
  guarded: { label: "With cleanup", ignores: (request) => request !== LATEST },
};

const percent = (ms) => `${(ms / END) * 100}%`;

function picked(time) {
  return REQUESTS.findLast((request) => request.start <= time);
}

function shown(mode, time) {
  const applied = REQUESTS.filter(
    (request) => request.land <= time && !mode.ignores(request),
  ).toSorted((a, b) => a.land - b.land);
  return applied.at(-1)?.name ?? "Loading...";
}

function lastEvent(time) {
  const events = REQUESTS.flatMap((request) => [
    { at: request.start, kind: "start", request },
    { at: request.land, kind: "land", request },
  ]).toSorted((a, b) => a.at - b.at);
  return events.findLast((event) => event.at <= time);
}

function narrate(mode, time) {
  const { kind, request } = lastEvent(time);
  const user = `user ${request.id}`;
  if (kind === "start") {
    if (request.id === 1)
      return `You pick ${user}. The effect calls <b>fetchUser(1)</b>.`;
    if (mode === MODES.raw)
      return `You pick ${user}. The effect calls <b>fetchUser(${request.id})</b>. The older requests are still on their way, and nothing stops them.`;
    return `You pick ${user}. React runs the old effect's cleanup first, which sets its <b>current</b> to false, then calls <b>fetchUser(${request.id})</b>.`;
  }
  if (request === LATEST)
    return `Request 3 lands and the card shows <b class="cool">Linus</b>, the user you picked.`;
  if (mode === MODES.guarded)
    return `Request ${request.id} lands, but its <b>current</b> is false, so its answer is <b class="cool">ignored</b>.`;
  if (request.land > LATEST.land)
    return `Request 1 was the slowest. It lands last and overwrites Linus with <b class="warm">Ada</b>. The card now shows the wrong user, and nothing will correct it.`;
  return `Request ${request.id} lands first and the card shows <b class="warm">${request.name}</b>, though you picked user 3.`;
}

function stateOf(mode, request, time) {
  if (time < request.land) return "pending";
  if (mode.ignores(request)) return "ignored";
  return request === LATEST ? "right" : "wrong";
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Effect">
      ${Object.entries(MODES)
        .map(
          ([key, mode]) =>
            `<button type="button" data-mode="${key}" aria-pressed="${key === "raw"}">${mode.label}</button>`,
        )
        .join("")}
    </div>
    <label>Time <output></output>
      <input type="range" min="0" max="${END}" step="50" value="0"></label>
    <ol class="race">
      ${REQUESTS.map(
        (request) => `
        <li>
          <span class="who">fetchUser(${request.id})</span>
          <span class="track">
            <span class="bar" style="left: ${percent(request.start)}"></span>
            <span class="land" style="left: ${percent(request.land)}"></span>
          </span>
        </li>`,
      ).join("")}
    </ol>
    <dl class="screen">
      <div><dt>Picked</dt><dd class="picked"></dd></div>
      <div><dt>Card shows</dt><dd class="card"></dd></div>
    </dl>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-mode]");
  const rows = root.querySelectorAll(".race li");
  let mode = MODES.raw;

  function draw() {
    const time = Number(slider.value);
    root.querySelector("output").textContent = `${time} ms`;
    rows.forEach((row, i) => {
      const request = REQUESTS[i];
      const started = time >= request.start;
      const reach = Math.min(time, request.land) - request.start;
      row.querySelector(".bar").style.width = started ? percent(reach) : "0";
      row.dataset.state = started ? stateOf(mode, request, time) : "idle";
    });
    const user = picked(time);
    const card = shown(mode, time);
    root.querySelector(".picked").textContent = `user ${user.id}`;
    const cardNode = root.querySelector(".card");
    cardNode.textContent = card;
    cardNode.dataset.state =
      card === "Loading..."
        ? "pending"
        : card === user.name
          ? "right"
          : "wrong";
    root.querySelector(".readout").innerHTML = narrate(mode, time);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      mode = MODES[button.dataset.mode];
      for (const other of buttons)
        other.setAttribute("aria-pressed", String(other === button));
      draw();
    });
  }
  slider.addEventListener("input", draw);
  draw();
}
