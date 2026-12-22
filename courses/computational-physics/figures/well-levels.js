const V_MIN = 1;
const V_MAX = 40;
const SCAN = 4000;

function evenResidual(E, v0, a) {
  const k = Math.sqrt(E + v0);
  return k * Math.tan(k * a) - Math.sqrt(-E);
}

function oddResidual(E, v0, a) {
  const k = Math.sqrt(E + v0);
  return k / Math.tan(k * a) + Math.sqrt(-E);
}

function bisect(f, lo, hi) {
  const sign = Math.sign(f(lo));
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(f(mid)) === sign) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function levels(v0, a) {
  const found = [];
  for (const [parity, f, trig] of [
    ["even", evenResidual, Math.cos],
    ["odd", oddResidual, Math.sin],
  ]) {
    const pole = (E) => trig(Math.sqrt(E + v0) * a);
    const g = (E) => f(E, v0, a);
    let prev = -v0 + 1e-6;
    for (let i = 1; i <= SCAN; i++) {
      const E = -v0 + 1e-6 + ((v0 - 2e-6) * i) / SCAN;
      const crossing = g(prev) * g(E) < 0;
      const jump = pole(prev) * pole(E) < 0;
      if (crossing && !jump) found.push({ E: bisect(g, prev, E), parity });
      prev = E;
    }
  }
  return found.toSorted((p, q) => p.E - q.E);
}

export default function mount(root) {
  root.innerHTML = `
    <label>Depth V0 = <output class="v"></output>
      <input class="v" type="range" min="${V_MIN}" max="${V_MAX}" step="0.5" value="25"></label>
    <div class="plots">
      <figure>
        <svg viewBox="-3 -0.5 6 ${V_MAX + 1}" preserveAspectRatio="none" role="img" aria-label="Energy levels in a finite square well">
          <path class="axis well"/>
          <g class="levels"></g>
        </svg>
        <figcaption>The well is the grey outline, of depth V0 and half-width 1. Each line is an energy level, blue for even states and orange for odd.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input.v");
  const group = root.querySelector(".levels");
  const ns = "http://www.w3.org/2000/svg";

  function draw() {
    const v0 = Number(slider.value);
    root.querySelector("output.v").textContent = v0.toFixed(1);
    root.querySelector(".well").setAttribute("d", `M-3 0H-1V${v0}H1V0H3`);
    const list = levels(v0, 1);
    group.replaceChildren();
    for (const { E, parity } of list) {
      const line = root.ownerDocument.createElementNS(ns, "path");
      line.setAttribute("d", `M-0.9 ${-E}H0.9`);
      line.setAttribute("class", parity === "even" ? "cool" : "warm");
      group.append(line);
    }
    const z = Math.sqrt(v0);
    root.querySelector(".readout").innerHTML =
      `<b class="cool">${list.length}</b> levels, lowest <b class="warm">${list[0].E.toFixed(3)}</b>, z = ${z.toFixed(2)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
