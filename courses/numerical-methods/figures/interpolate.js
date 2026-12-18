const XS = [0, 1, 2, 3, 4, 5, 6];
const START = [1.2, 1.8, 2, 1.6, 1.1, 1, 1.4];
const Y0 = -1;
const Y1 = 4;

const lagrange = (ys, x) =>
  XS.reduce(
    (sum, xi, i) =>
      sum +
      XS.reduce(
        (term, xj, j) => (j === i ? term : (term * (x - xj)) / (xi - xj)),
        ys[i],
      ),
    0,
  );

const samples = (ys) => {
  const points = [];
  for (let x = -0.25; x <= 6.25 + 1e-9; x += 0.025)
    points.push([x, lagrange(ys, x)]);
  return points;
};

export default function mount(root) {
  const W = 400;
  const H = 280;
  const sx = (x) => 16 + ((x + 0.25) / 6.5) * (W - 32);
  const sy = (y) => {
    const t = (Math.min(Math.max(y, Y0 - 0.5), Y1 + 0.5) - Y0) / (Y1 - Y0);
    return H - 12 - t * (H - 24);
  };
  const path = (points) => `M${points.map(([x, y]) => `${sx(x)} ${sy(y)}`)}`;

  root.innerHTML = `
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Seven points and the polynomial through them; the points can be dragged">
          <path class="axis" d="M0 ${sy(0)}H${W}"/>
          <path class="exact"/>
          <path class="curve"/>
          ${XS.map(
            (_, i) =>
              `<g class="handle" tabindex="0" role="slider" aria-label="Point ${i + 1}" aria-valuemin="${Y0}" aria-valuemax="${Y1}">
                <circle r="22"/><circle class="dot cool" r="6"/></g>`,
          ).join("")}
        </svg>
        <figcaption>The degree-6 polynomial through seven points. Drag a point up or down, or focus it and press the arrow keys. The dashed line is the curve before the last move.</figcaption>
      </figure>
    </div>
    <p class="readout">Move one point and watch the whole curve.</p>`;

  const ys = [...START];
  const svg = root.querySelector("svg");
  const handles = [...root.querySelectorAll(".handle")];
  const ghost = root.querySelector(".exact");
  let before = null;

  function draw() {
    root.querySelector(".curve").setAttribute("d", path(samples(ys)));
    handles.forEach((handle, i) => {
      handle.setAttribute("transform", `translate(${sx(XS[i])} ${sy(ys[i])})`);
      handle.setAttribute("aria-valuenow", ys[i].toFixed(1));
    });
  }

  function begin() {
    before = [...ys];
    ghost.setAttribute("d", path(samples(before)));
  }

  function report(k) {
    const now = samples(ys);
    const old = samples(before);
    let far = 0;
    let at = 0;
    now.forEach(([x, y], s) => {
      const change = Math.abs(y - old[s][1]);
      if (Math.abs(x - XS[k]) > 1 && change > far) {
        far = change;
        at = x;
      }
    });
    root.querySelector(".readout").innerHTML =
      `<b class="cool">Point ${k + 1}</b> moved by ${Math.abs(ys[k] - before[k]).toFixed(2)}. ` +
      `More than one step away from it, the curve moved by up to ${far.toFixed(2)}, at x = ${at.toFixed(1)}.`;
  }

  function toY(event) {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
    const t = (H - 12 - point.y) / (H - 24);
    return Math.min(Math.max(Y0 + t * (Y1 - Y0), Y0), Y1);
  }

  handles.forEach((handle, k) => {
    handle.addEventListener("pointerdown", (event) => {
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("dragging");
      begin();
    });
    handle.addEventListener("pointermove", (event) => {
      if (!handle.hasPointerCapture(event.pointerId)) return;
      ys[k] = toY(event);
      draw();
      report(k);
    });
    handle.addEventListener("pointerup", () =>
      handle.classList.remove("dragging"),
    );
    handle.addEventListener("focus", begin);
    handle.addEventListener("keydown", (event) => {
      const step = { ArrowUp: 0.1, ArrowDown: -0.1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      ys[k] = Math.min(Math.max(ys[k] + step, Y0), Y1);
      draw();
      report(k);
    });
  });
  draw();
}
