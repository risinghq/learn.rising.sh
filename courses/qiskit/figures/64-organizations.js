// The Open plan's rolling window: 28 days (today back to 27 days ago). As time
// moves, usages age and leave the window; the consumption is recalculated.
(() => {
  const CAP = 600;
  const DAYS = 45;
  const PX = 13;
  const HEIGHT = 120;
  const usages = [
    [0, 60],
    [3, 200],
    [10, 90],
    [20, 150],
    [28, 80],
    [40, 120],
  ];
  const root = document.getElementById("figure-64-organizations");
  root.innerHTML = `
    <label>days elapsed = <output></output>
      <input type="range" min="0" max="20" step="1" value="0"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -${HEIGHT + 20} ${DAYS * PX} ${HEIGHT + 30}" preserveAspectRatio="none"
             role="img" aria-label="QPU usages inside and outside the 28-day window">
          <rect x="0" y="-${HEIGHT}" width="${27 * PX + PX}" height="${HEIGHT}"
                style="fill:#8882"/>
          <path class="axis" d="M0 0H${DAYS * PX}"/>
          <path class="exact" d="M${28 * PX} 0V-${HEIGHT}"/>
          <text x="${2 * PX}" y="-${HEIGHT - 4}" style="fill:#888;stroke:none;font-size:9px">window: today back to 27 days ago</text>
          <g class="bars"></g>
        </svg>
        <figcaption>Each bar is a QPU usage; its height is its seconds and its
        position is how many days ago it happened.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const bars = root.querySelector(".bars");
  for (const [age, seconds] of usages) {
    const bar = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bar.setAttribute("y", -(seconds / CAP) * HEIGHT);
    bar.setAttribute("width", PX * 0.7);
    bar.setAttribute("height", (seconds / CAP) * HEIGHT);
    bar.dataset.age = age;
    bar.dataset.seconds = seconds;
    bars.appendChild(bar);
  }

  function draw() {
    const days = Number(slider.value);
    let spent = 0;
    for (const bar of bars.children) {
      const age = Number(bar.dataset.age) + days;
      const inside = age <= 27;
      if (inside) spent += Number(bar.dataset.seconds);
      bar.setAttribute("x", age * PX);
      bar.setAttribute(
        "style",
        inside ? "fill:var(--leapfrog);opacity:.85" : "fill:#888;opacity:.25",
      );
    }
    root.querySelector("output").value = `${days} days`;
    root.querySelector(".readout").textContent =
      `used ${spent} s of ${CAP} s → ${CAP - spent} s left`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
