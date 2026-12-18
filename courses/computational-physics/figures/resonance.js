export default function mount(root) {
  const END = 120;
  const DT = 0.02;
  const B = 0.2;
  root.innerHTML = `
    <label>ω = <output></output>
      <input type="range" min="0.2" max="2" step="0.05" value="0.8"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -8 ${END} 16" preserveAspectRatio="none" role="img" aria-label="Position over time">
          <path class="axis" d="M0 0H${END}"/><path class="leapfrog"/>
        </svg>
        <figcaption>x over time from 0 to ${END}, with friction ${B}.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 2.2 6" role="img" aria-label="Steady swing against drive frequency">
          <path class="axis" d="M0 5.5H2.2"/><path class="exact"/>
          <circle class="dot cool" r="0.06"/>
        </svg>
        <figcaption>Steady swing against ω. The dot is the swing now.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const curve = [];
  for (let w = 0.1; w <= 2.2; w += 0.02)
    curve.push([w, 5.5 - 1 / Math.hypot(1 - w * w, B * w)]);
  root.querySelector(".exact").setAttribute("d", `M${curve.join(" ")}`);

  function accel(t, x, v, w) {
    return -x - B * v + Math.cos(w * t);
  }

  function draw() {
    const w = Number(slider.value);
    let [t, x, v] = [0, 0, 0];
    const path = [[0, 0]];
    let tail = 0;
    while (t < END - 1e-9) {
      const k1x = v;
      const k1v = accel(t, x, v, w);
      const k2x = v + (DT / 2) * k1v;
      const k2v = accel(t + DT / 2, x + (DT / 2) * k1x, v + (DT / 2) * k1v, w);
      const k3x = v + (DT / 2) * k2v;
      const k3v = accel(t + DT / 2, x + (DT / 2) * k2x, v + (DT / 2) * k2v, w);
      const k4x = v + DT * k3v;
      const k4v = accel(t + DT, x + DT * k3x, v + DT * k3v, w);
      x += (DT / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      v += (DT / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      t += DT;
      path.push([t, -x]);
      if (t > END - 40) tail = Math.max(tail, Math.abs(x));
    }
    const exact = 1 / Math.hypot(1 - w * w, B * w);
    root.querySelector(".leapfrog").setAttribute("d", `M${path.join(" ")}`);
    const dot = root.querySelector(".dot");
    dot.setAttribute("cx", w);
    dot.setAttribute("cy", 5.5 - tail);
    root.querySelector("output").textContent = w.toFixed(2);
    root.querySelector(".readout").innerHTML =
      `Swing: <b class="cool">${tail.toFixed(2)}</b>, ` +
      `formula ${exact.toFixed(2)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
