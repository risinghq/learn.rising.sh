const ROWS = 10_000;
const PLACES = {
  app: {
    label: "useState in App",
    rendered: ["app", "field", "list", "row"],
    cost: "6.39 ms",
  },
  field: {
    label: "useState in EmailField",
    rendered: ["field"],
    cost: "0.03 ms",
  },
};
const PER_KEYSTROKE = { app: 1, field: 1, list: 1, row: ROWS };

const count = (n) => n.toLocaleString("en-US");
const plural = (n, word) => (n === 1 ? word : `${word}s`);

function narrate(place, keystrokes, total) {
  if (keystrokes === 0)
    return "Type in the field. Each keystroke sets the email state.";
  if (place === PLACES.app)
    return `${count(keystrokes)} ${plural(keystrokes, "keystroke")} made <b class="warm">${count(total)}</b> ${plural(total, "component call")}. ProductList never reads the email, yet each keystroke renders all ${count(ROWS)} rows: <b class="warm">${place.cost}</b> on the test laptop.`;
  return `${count(keystrokes)} ${plural(keystrokes, "keystroke")} made <b class="cool">${count(total)}</b> ${plural(total, "component call")}. Only EmailField reads the email, so only it renders: <b class="cool">${place.cost}</b> a keystroke.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Where the email state lives">
      ${Object.entries(PLACES)
        .map(
          ([key, place]) =>
            `<button type="button" data-place="${key}" aria-pressed="${key === "app"}">${place.label}</button>`,
        )
        .join("")}
    </div>
    <input type="text" aria-label="Email" placeholder="Type an email" autocomplete="off" spellcheck="false">
    <ul class="tree" aria-label="Components and how often each rendered">
      <li><span data-node="app">App <output>0</output></span>
        <ul>
          <li><span data-node="field">EmailField <output>0</output></span></li>
          <li><span data-node="list">ProductList <output>0</output></span>
            <ul><li><span data-node="row">Row × ${count(ROWS)} <output>0</output></span></li></ul>
          </li>
        </ul>
      </li>
    </ul>
    <p class="readout" aria-live="polite"></p>`;

  const field = root.querySelector("input");
  const buttons = root.querySelectorAll("button[data-place]");
  const nodes = root.querySelectorAll("[data-node]");
  let place = PLACES.app;
  let renders = {};
  let keystrokes = 0;

  function draw() {
    let total = 0;
    for (const node of nodes) {
      const n = renders[node.dataset.node] ?? 0;
      total += n;
      node.querySelector("output").textContent = count(n);
      node.classList.toggle(
        "on",
        keystrokes > 0 && place.rendered.includes(node.dataset.node),
      );
    }
    root.querySelector(".readout").innerHTML = narrate(
      place,
      keystrokes,
      total,
    );
  }

  function reset() {
    renders = {};
    keystrokes = 0;
    field.value = "";
    draw();
  }

  field.addEventListener("input", () => {
    keystrokes += 1;
    for (const node of place.rendered)
      renders[node] = (renders[node] ?? 0) + PER_KEYSTROKE[node];
    draw();
  });
  for (const button of buttons) {
    button.addEventListener("click", () => {
      place = PLACES[button.dataset.place];
      for (const other of buttons)
        other.setAttribute("aria-pressed", String(other === button));
      reset();
    });
  }
  draw();
}
