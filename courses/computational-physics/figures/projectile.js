export default function mount(root) {
  const G = 9.8;
  const V0 = 10;
  const C = 0.05;
  const DT = 0.005;
  root.innerHTML = `
    <label>angle = <output></output>°
      <input type="range" min="5" max="85" step="1" value="30"></label>
    <figure>
      <svg viewBox="-0.5 -5.5 12 6.5" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Path of a thrown ball with and without drag">
        <path class="axis" d="M-0.5 0H11.5"/>
        <path class="exact"/><path class="leapfrog"/>
        <circle class="dot cool" r="0.12"/>
      </svg>
      <figcaption>Dashed: no drag. Solid: drag ${C}.</figcaption>
    </figure>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");

  function accel(vx, vy, c) {
    const speed = Math.hypot(vx, vy);
    return [-c * speed * vx, -G - c * speed * vy];
  }

  function fly(angle) {
    const a = (angle * Math.PI) / 180;
    let [x, y, vx, vy] = [0, 0, V0 * Math.cos(a), V0 * Math.sin(a)];
    const path = [[0, 0]];
    for (;;) {
      const [a1x, a1y] = accel(vx, vy, C);
      const [a2x, a2y] = accel(vx + (DT / 2) * a1x, vy + (DT / 2) * a1y, C);
      const [a3x, a3y] = accel(vx + (DT / 2) * a2x, vy + (DT / 2) * a2y, C);
      const [a4x, a4y] = accel(vx + DT * a3x, vy + DT * a3y, C);
      const k2x = vx + (DT / 2) * a1x;
      const k2y = vy + (DT / 2) * a1y;
      const k3x = vx + (DT / 2) * a2x;
      const k3y = vy + (DT / 2) * a2y;
      const k4x = vx + DT * a3x;
      const k4y = vy + DT * a3y;
      const nx = x + (DT / 6) * (vx + 2 * k2x + 2 * k3x + k4x);
      const ny = y + (DT / 6) * (vy + 2 * k2y + 2 * k3y + k4y);
      const nvx = vx + (DT / 6) * (a1x + 2 * a2x + 2 * a3x + a4x);
      const nvy = vy + (DT / 6) * (a1y + 2 * a2y + 2 * a3y + a4y);
      if (ny < 0) {
        const f = y / (y - ny);
        const range = x + f * (nx - x);
        path.push([range, 0]);
        return { path, range };
      }
      [x, y, vx, vy] = [nx, ny, nvx, nvy];
      path.push([x, -y]);
    }
  }

  function draw() {
    const angle = Number(slider.value);
    const a = (angle * Math.PI) / 180;
    const plainRange = (V0 * V0 * Math.sin(2 * a)) / G;
    const plain = [];
    for (let i = 0; i <= 60; i++) {
      const x = (plainRange * i) / 60;
      plain.push([
        x,
        -(x * Math.tan(a) - (G * x * x) / (2 * V0 * V0 * Math.cos(a) ** 2)),
      ]);
    }
    const { path, range } = fly(angle);
    root.querySelector(".exact").setAttribute("d", `M${plain.join(" ")}`);
    root.querySelector(".leapfrog").setAttribute("d", `M${path.join(" ")}`);
    const dot = root.querySelector(".dot");
    dot.setAttribute("cx", range);
    dot.setAttribute("cy", 0);
    root.querySelector("output").textContent = angle;
    root.querySelector(".readout").innerHTML =
      `Range with drag <b class="cool">${range.toFixed(2)}</b>, ` +
      `without ${plainRange.toFixed(2)}`;
  }
  slider.addEventListener("input", draw);
  draw();
}
