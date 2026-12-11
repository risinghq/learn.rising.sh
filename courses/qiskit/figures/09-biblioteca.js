// An N-local circuit on three qubits: a rotation layer, then a CZ layer,
// repeated, plus a final rotation layer. The slider chooses the repetitions.
(() => {
  const WIRE_Y = [24, 54, 84];
  const QUBITS = 3;
  const PAIRS = [
    [0, 1],
    [1, 2],
    [0, 2],
  ];
  const root = document.getElementById("figure-09-biblioteca");
  root.innerHTML = `
    <label>repeticiones = <output></output>
      <input type="range" min="0" max="4" step="1" value="3"></label>
    <div class="plots">
      <figure>
        <svg role="img" aria-label="Esquema de un circuito N-local de tres qubits"></svg>
        <figcaption>Capas de RX y de CZ, con sus parámetros</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const svg = root.querySelector("svg");
  const slider = root.querySelector("input");

  function box(i, x, label) {
    const y = WIRE_Y[i] - 8;
    return (
      `<rect x="${x - 9}" y="${y}" width="18" height="16" rx="2" style="stroke:var(--leapfrog)"/>` +
      `<text x="${x}" y="${y + 11.5}" text-anchor="middle" font-size="8" style="fill:currentColor;stroke:none">${label}</text>`
    );
  }

  function cz(a, b, x) {
    return (
      `<line x1="${x}" y1="${WIRE_Y[a]}" x2="${x}" y2="${WIRE_Y[b]}" stroke="#888"/>` +
      `<circle cx="${x}" cy="${WIRE_Y[a]}" r="2.5" style="fill:currentColor;stroke:none"/>` +
      `<circle cx="${x}" cy="${WIRE_Y[b]}" r="2.5" style="fill:currentColor;stroke:none"/>`
    );
  }

  function draw() {
    const reps = Number(slider.value);
    root.querySelector("output").value = reps;
    const step = 52;
    const width = 30 + reps * step + 30;
    svg.setAttribute("viewBox", `0 0 ${width} ${WIRE_Y[QUBITS - 1] + 16}`);

    let marks = "";
    for (let i = 0; i < QUBITS; i++) {
      marks += `<line x1="8" y1="${WIRE_Y[i]}" x2="${width - 8}" y2="${WIRE_Y[i]}" stroke="#888"/>`;
    }
    let theta = 0;
    let x = 24;
    for (let r = 0; r < reps; r++) {
      for (let i = 0; i < QUBITS; i++) marks += box(i, x, `θ${theta++}`);
      PAIRS.forEach(([a, b], j) => {
        marks += cz(a, b, x + 14 + j * 10);
      });
      x += step;
    }
    for (let i = 0; i < QUBITS; i++) marks += box(i, x, `θ${theta++}`);
    svg.innerHTML = marks;
    root.querySelector(".readout").textContent =
      `${reps} repeticiones → ${reps + 1} capas de rotación · ${3 * (reps + 1)} parámetros · ${3 * reps} CZ`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
