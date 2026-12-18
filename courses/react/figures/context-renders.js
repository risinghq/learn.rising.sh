const ROWS = 1_000;
const VALUES = {
  inline: {
    label: "value={{ name, setName }}",
    renders: {
      cart: ["app", "button", "row"],
      rename: ["app", "button", "row"],
    },
  },
  memo: {
    label: "useMemo(…, [name])",
    renders: { cart: ["app", "button"], rename: ["app", "button", "row"] },
  },
};
const PER_UPDATE = { app: 1, button: 1, row: ROWS };

const count = (n) => n.toLocaleString("en-US");

function narrate(value, last, rows) {
  if (last === null)
    return "Add an item to the cart or rename the user. App holds both, so either click renders App.";
  if (last === "rename")
    return `The name changed, so every row that shows it must render: <b class="cool">${count(rows)}</b> row renders so far.`;
  if (value === VALUES.inline)
    return `The cart changed, not the name. App built a new <code>{ name, setName }</code> object, React compared it with <code>Object.is</code>, saw a different object and rendered all ${count(ROWS)} rows: <b class="warm">${count(rows)}</b> row renders so far, about <b class="warm">1.3 ms</b> a click on the test laptop.`;
  return `The cart changed, not the name. <code>useMemo</code> handed the provider the same object as before, so no row rendered: <b class="cool">${count(rows)}</b> row renders so far, about <b class="cool">0.02 ms</b> a click.`;
}

export default function mount(root) {
  root.innerHTML = `
    <div class="modes" role="group" aria-label="Provider value">
      ${Object.entries(VALUES)
        .map(
          ([key, value]) =>
            `<button type="button" data-value="${key}" aria-pressed="${key === "inline"}"><code>${value.label}</code></button>`,
        )
        .join("")}
    </div>
    <div class="modes" role="group" aria-label="Updates">
      <button type="button" data-update="cart">Add to cart</button>
      <button type="button" data-update="rename">Rename</button>
    </div>
    <ul class="tree" aria-label="Components and how often each rendered">
      <li><span data-node="app">App, the provider <output>0</output></span>
        <ul>
          <li><span data-node="button">CartButton <output>0</output></span></li>
          <li><span data-node="feed">memo(Feed) <output>0</output></span>
            <ul><li><span data-node="row">memo(Row) × ${count(ROWS)}, useUser() <output>0</output></span></li></ul>
          </li>
        </ul>
      </li>
    </ul>
    <p class="readout" aria-live="polite"></p>`;

  const valueButtons = root.querySelectorAll("button[data-value]");
  const updateButtons = root.querySelectorAll("button[data-update]");
  const nodes = root.querySelectorAll("[data-node]");
  let value = VALUES.inline;
  let renders = {};
  let last = null;

  function draw() {
    for (const node of nodes) {
      const name = node.dataset.node;
      node.querySelector("output").textContent = count(renders[name] ?? 0);
      node.classList.toggle(
        "on",
        last !== null && value.renders[last].includes(name),
      );
    }
    root.querySelector(".readout").innerHTML = narrate(
      value,
      last,
      renders.row ?? 0,
    );
  }

  for (const button of updateButtons) {
    button.addEventListener("click", () => {
      last = button.dataset.update;
      for (const name of value.renders[last])
        renders[name] = (renders[name] ?? 0) + PER_UPDATE[name];
      draw();
    });
  }
  for (const button of valueButtons) {
    button.addEventListener("click", () => {
      value = VALUES[button.dataset.value];
      for (const other of valueButtons)
        other.setAttribute("aria-pressed", String(other === button));
      renders = {};
      last = null;
      draw();
    });
  }
  draw();
}
