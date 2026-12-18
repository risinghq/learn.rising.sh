const TYPES = ["Circle", "Rect", "Int"];

const METHODS = [
  { sig: ["Circle", "Any"], result: "circle first" },
  { sig: ["Any", "Circle"], result: "circle second" },
  { sig: ["Any", "Any"], result: "neither is a circle" },
];
const TIE_BREAKER = { sig: ["Circle", "Circle"], result: "two circles" };

function isSubtype(type, of) {
  return of === "Any" || type === of;
}

function matches(method, args) {
  return method.sig.every((type, i) => isSubtype(args[i], type));
}

function moreSpecific(m, n) {
  return (
    m.sig.every((type, i) => isSubtype(type, n.sig[i])) &&
    m.sig.some((type, i) => type !== n.sig[i])
  );
}

function signature(method) {
  const [a, b] = method.sig.map((type, i) =>
    type === "Any" ? "ab"[i] : `${"ab"[i]}::${type}`,
  );
  return `collide(${a}, ${b})`;
}

function resolve(methods, args) {
  const candidates = methods.filter((m) => matches(m, args));
  const best = candidates.filter(
    (m) => !candidates.some((other) => moreSpecific(other, m)),
  );
  return { candidates, best };
}

function stateOf(method, candidates, best) {
  if (!candidates.includes(method)) return { state: "off", tag: "no match" };
  if (best.length > 1 && best.includes(method))
    return { state: "wrong", tag: "tied" };
  if (best.includes(method)) return { state: "right", tag: "wins" };
  return { state: "", tag: "matches, less specific" };
}

function narrate(args, best) {
  const call = `collide(::${args[0]}, ::${args[1]})`;
  if (best.length === 1)
    return `<code>${call}</code> returns <b class="cool">"${best[0].result}"</b>. Every other method that matches is a more general case of this one.`;
  return `<b class="warm">MethodError: ${call} is ambiguous.</b> Both tied methods match and neither is a special case of the other. Julia refuses to pick one.`;
}

export default function mount(root) {
  root.innerHTML = `
    ${["a", "b"]
      .map(
        (name, i) => `
      <div class="modes" role="group" aria-label="Type of ${name}">
        ${TYPES.map(
          (type) =>
            `<button type="button" data-arg="${i}" data-type="${type}" aria-pressed="${type === "Circle"}">${name}::${type}</button>`,
        ).join("")}
      </div>`,
      )
      .join("")}
    <ul class="items"></ul>
    <div class="modes" role="group" aria-label="Methods">
      <button type="button" data-tie aria-pressed="false">Add collide(a::Circle, b::Circle)</button>
    </div>
    <p class="readout" aria-live="polite"></p>`;

  const args = ["Circle", "Circle"];
  let tieBreaker = false;
  const list = root.querySelector(".items");
  const tie = root.querySelector("[data-tie]");

  function draw() {
    const methods = tieBreaker ? [TIE_BREAKER, ...METHODS] : METHODS;
    const { candidates, best } = resolve(methods, args);
    list.innerHTML = methods
      .map((method) => {
        const { state, tag } = stateOf(method, candidates, best);
        return `<li data-state="${state}"><code>${signature(method)}</code><span class="tag">${tag}</span></li>`;
      })
      .join("");
    root.querySelector(".readout").innerHTML = narrate(args, best);
  }

  for (const button of root.querySelectorAll("button[data-arg]")) {
    button.addEventListener("click", () => {
      const i = Number(button.dataset.arg);
      args[i] = button.dataset.type;
      for (const other of root.querySelectorAll(`button[data-arg="${i}"]`))
        other.setAttribute("aria-pressed", String(other === button));
      draw();
    });
  }
  tie.addEventListener("click", () => {
    tieBreaker = !tieBreaker;
    tie.setAttribute("aria-pressed", String(tieBreaker));
    draw();
  });
  draw();
}
