// Magnetization of a 4-spin Ising chain (J = 1, h = 0.5) from |0000>: the
// Trotter curve against the exact one, while the slider moves the step dt.
(() => {
  const N = 4;
  const DIM = 1 << N;
  const J = 1;
  const H = 0.5;
  const K = 12;
  const FINE = 50;
  const root = document.getElementById("figure-10-visualizar");
  root.innerHTML = `
    <label>dt = <output></output>
      <input type="range" min="0.05" max="0.5" step="0.01" value="0.1"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 340 200" role="img" aria-label="Magnetización de la cadena en el tiempo"></svg>
        <figcaption>Magnetización media tras cada paso de Trotter</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const svg = root.querySelector("svg");
  const slider = root.querySelector("input");

  function step(re, im, dt) {
    for (let i = 0; i < N - 1; i++) {
      for (let s = 0; s < DIM; s++) {
        const e = ((s >> i) & 1) === ((s >> (i + 1)) & 1) ? 1 : -1;
        const c = Math.cos(J * dt * e),
          w = Math.sin(J * dt * e);
        const ar = re[s],
          ai = im[s];
        re[s] = ar * c + ai * w;
        im[s] = ai * c - ar * w;
      }
    }
    for (let i = 0; i < N; i++) {
      const c = Math.cos(H * dt),
        w = Math.sin(H * dt);
      for (let s = 0; s < DIM; s++) {
        if ((s >> i) & 1) continue;
        const t = s | (1 << i);
        const ar = re[s],
          ai = im[s],
          br = re[t],
          bi = im[t];
        re[s] = c * ar + w * bi;
        im[s] = c * ai - w * br;
        re[t] = c * br + w * ai;
        im[t] = c * bi - w * ar;
      }
    }
  }

  function mz(re, im) {
    let total = 0;
    for (let s = 0; s < DIM; s++) {
      const p = re[s] * re[s] + im[s] * im[s];
      for (let i = 0; i < N; i++) total += p * (1 - 2 * ((s >> i) & 1));
    }
    return total / N;
  }

  function curve(dt, subdivisions) {
    const re = new Float64Array(DIM);
    const im = new Float64Array(DIM);
    re[0] = 1;
    const points = [mz(re, im)];
    for (let k = 1; k <= K; k++) {
      for (let s = 0; s < subdivisions; s++) step(re, im, dt / subdivisions);
      points.push(mz(re, im));
    }
    return points;
  }

  const X0 = 34,
    X1 = 330,
    Y0 = 14,
    Y1 = 172;
  const px = (k) => X0 + ((X1 - X0) * k) / K;
  const py = (v) => Y0 + (1 - v) * (Y1 - Y0);
  const path = (points) =>
    points
      .map((v, k) => `${k ? "L" : "M"}${px(k).toFixed(1)} ${py(v).toFixed(1)}`)
      .join("");

  function draw() {
    const dt = Number(slider.value);
    root.querySelector("output").value = dt.toFixed(2);
    const trotter = curve(dt, 1);
    const exact = curve(dt, FINE);
    svg.innerHTML = `
      <path class="axis" d="M${X0} ${Y0}V${Y1}H${X1}"/>
      <text x="${X0 - 6}" y="${py(1) + 3}" text-anchor="end" font-size="9" style="fill:currentColor;stroke:none">1</text>
      <text x="${X0 - 6}" y="${py(0) + 3}" text-anchor="end" font-size="9" style="fill:currentColor;stroke:none">0</text>
      <text x="${px(0)}" y="${Y1 + 14}" text-anchor="middle" font-size="9" style="fill:currentColor;stroke:none">0</text>
      <text x="${px(K)}" y="${Y1 + 14}" text-anchor="middle" font-size="9" style="fill:currentColor;stroke:none">${K} pasos</text>
      <path class="exact" d="${path(exact)}"/>
      <path class="leapfrog" d="${path(trotter)}"/>
      <text x="${X1 - 4}" y="${Y0 + 10}" text-anchor="end" font-size="10" style="fill:var(--leapfrog);stroke:none">Trotter</text>
      <text x="${X1 - 4}" y="${Y0 + 24}" text-anchor="end" font-size="10" style="fill:#888;stroke:none">exacta</text>`;
    root.querySelector(".readout").textContent =
      `Último punto: Trotter ${trotter[K].toFixed(3)} · exacta ${exact[K].toFixed(3)}`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
