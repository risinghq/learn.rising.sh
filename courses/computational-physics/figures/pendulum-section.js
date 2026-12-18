export default function mount(root) {
  const ALPHA = 0.2;
  const DRIVE = 0.666;
  const LO = 0.3;
  const HI = 1.5;
  const PERIOD = (2 * Math.PI) / DRIVE;
  root.innerHTML = `
    <label>f = <output></output>
      <input type="range" min="${LO}" max="${HI}" step="0.01" value="0.9"></label>
    <div class="plots">
      <figure>
        <svg viewBox="${LO} -3.5 ${HI - LO} 7" preserveAspectRatio="none" role="img" aria-label="Section speed against push strength">
          <path class="axis" d="M${LO} 0H${HI}"/><path class="curve"/><path class="exact marker"/>
        </svg>
        <figcaption>Speed at each push, for each f.</figcaption>
      </figure>
      <figure>
        <svg viewBox="-3.4 -3.5 6.8 7" preserveAspectRatio="none" role="img" aria-label="Poincare section">
          <path class="axis" d="M-3.4 0H3.4M0 -3.5V3.5"/><path class="warm"/>
        </svg>
        <figcaption>The section at this f: angle across, speed up.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");

  function accel(f, t, th, w) {
    return -Math.sin(th) - ALPHA * w + f * Math.cos(DRIVE * t);
  }

  function section(f, skip, count, per) {
    const dt = PERIOD / per;
    let t = 0;
    let th = 0.2;
    let w = 0;
    const out = [];
    for (let n = 0; n < skip + count; n++) {
      for (let i = 0; i < per; i++) {
        const k1t = w;
        const k1w = accel(f, t, th, w);
        const k2t = w + (dt / 2) * k1w;
        const k2w = accel(
          f,
          t + dt / 2,
          th + (dt / 2) * k1t,
          w + (dt / 2) * k1w,
        );
        const k3t = w + (dt / 2) * k2w;
        const k3w = accel(
          f,
          t + dt / 2,
          th + (dt / 2) * k2t,
          w + (dt / 2) * k2w,
        );
        const k4t = w + dt * k3w;
        const k4w = accel(f, t + dt, th + dt * k3t, w + dt * k3w);
        th += (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
        w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
        t += dt;
      }
      if (n >= skip) {
        const wrapped =
          ((((th + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) -
          Math.PI;
        out.push([wrapped, w]);
      }
    }
    return out;
  }

  const columns = 120;
  const dots = [];
  for (let i = 0; i <= columns; i++) {
    const f = LO + ((HI - LO) * i) / columns;
    for (const [, w] of section(f, 40, 20, 100)) dots.push(`M${f} ${-w}v0.03`);
  }
  root.querySelector(".curve").setAttribute("d", dots.join(""));
  const marker = root.querySelector(".marker");

  function draw() {
    const f = Number(slider.value);
    marker.setAttribute("d", `M${f} -3.5V3.5`);
    const points = section(f, 60, 200, 200);
    root
      .querySelector(".warm")
      .setAttribute("d", points.map(([a, w]) => `M${a} ${-w}v0.03`).join(""));
    const seen = new Set(
      points.map(([a, w]) => `${a.toFixed(2)},${w.toFixed(2)}`),
    );
    root.querySelector("output").textContent = f.toFixed(2);
    const chaotic = seen.size > 12;
    root.querySelector(".readout").innerHTML =
      `${points.length} pushes give <b class="${chaotic ? "warm" : "cool"}">${seen.size}</b> distinct point${seen.size === 1 ? "" : "s"}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
