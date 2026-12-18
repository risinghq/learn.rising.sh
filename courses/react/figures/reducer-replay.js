const ACTIONS = [
  { type: "add", text: "milk" },
  { type: "add", text: "eggs" },
  { type: "toggle", id: 1 },
  { type: "add", text: "bread" },
  { type: "remove", id: 2 },
  { type: "toggle", id: 3 },
];

function todos(list, action) {
  switch (action.type) {
    case "add": {
      const id = Math.max(0, ...list.map((todo) => todo.id)) + 1;
      return [...list, { id, text: action.text, done: false }];
    }
    case "toggle":
      return list.map((todo) =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo,
      );
    case "remove":
      return list.filter((todo) => todo.id !== action.id);
    default:
      return list;
  }
}

const HISTORY = [[]];
for (const action of ACTIONS) HISTORY.push(todos(HISTORY.at(-1), action));

function format(action) {
  const field =
    "text" in action ? `text: "${action.text}"` : `id: ${action.id}`;
  return `{ type: "${action.type}", ${field} }`;
}

function narrate(step) {
  if (step === 0)
    return `No actions yet. The state is the initial value, <b>[]</b>.`;
  const action = ACTIONS[step - 1];
  const before = HISTORY[step - 1];
  const after = HISTORY[step];
  const fresh = after.filter((todo) => !before.includes(todo)).length;
  const shared = after.length - fresh;
  const replay = `<b>ACTIONS.slice(0, ${step}).reduce(todos, [])</b> gives this state again, every time.`;
  if (action.type === "remove")
    return `A new array without todo ${action.id}. The ${shared} todos that remain are the same objects as before. ${replay}`;
  const copied = fresh === 1 ? "one new object" : `${fresh} new objects`;
  return `A new array with ${copied}. The other ${shared} ${shared === 1 ? "todo is" : "todos are"} the same objects as before, shared, not copied. ${replay}`;
}

export default function mount(root) {
  root.innerHTML = `
    <label>Actions applied <output></output>
      <input type="range" min="0" max="${ACTIONS.length}" step="1" value="0"></label>
    <ol class="log">
      ${ACTIONS.map((action) => `<li><code>${format(action)}</code></li>`).join("")}
    </ol>
    <ul class="items" aria-label="State"></ul>
    <p class="readout" aria-live="polite"></p>`;

  const slider = root.querySelector("input");
  const entries = root.querySelectorAll(".log li");
  const items = root.querySelector(".items");

  function draw() {
    const step = Number(slider.value);
    root.querySelector("output").textContent = `${step} of ${ACTIONS.length}`;
    entries.forEach((entry, i) => {
      entry.dataset.state = i < step ? "applied" : "pending";
      if (i === step - 1) entry.setAttribute("aria-current", "step");
      else entry.removeAttribute("aria-current");
    });
    const before = HISTORY[step - 1] ?? [];
    items.innerHTML = HISTORY[step]
      .map((todo) => {
        const state = step > 0 && !before.includes(todo) ? "new" : "shared";
        const tag = state === "new" ? "new object" : "same object";
        return `<li data-state="${state}"><span>${todo.done ? "✓" : "○"} ${todo.text}</span><span class="tag">${tag}</span></li>`;
      })
      .join("");
    if (HISTORY[step].length === 0)
      items.innerHTML = `<li class="empty">empty list</li>`;
    root.querySelector(".readout").innerHTML = narrate(step);
  }

  slider.addEventListener("input", draw);
  draw();
}
