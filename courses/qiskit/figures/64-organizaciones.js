// La ventana móvil del plan Open: 28 días (hoy hasta hace 27). Al mover el
// tiempo, los usos envejecen y salen de la ventana; el consumo se recalcula.
(() => {
  const TOPE = 600;
  const DIAS = 45;
  const PX = 13;
  const ALTO = 120;
  const usos = [
    [0, 60],
    [3, 200],
    [10, 90],
    [20, 150],
    [28, 80],
    [40, 120],
  ];
  const root = document.getElementById("figure-64-organizaciones");
  root.innerHTML = `
    <label>días transcurridos = <output></output>
      <input type="range" min="0" max="20" step="1" value="0"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -${ALTO + 20} ${DIAS * PX} ${ALTO + 30}" preserveAspectRatio="none"
             role="img" aria-label="Usos de QPU dentro y fuera de la ventana de 28 días">
          <rect x="0" y="-${ALTO}" width="${27 * PX + PX}" height="${ALTO}"
                style="fill:#8882"/>
          <path class="axis" d="M0 0H${DIAS * PX}"/>
          <path class="exact" d="M${28 * PX} 0V-${ALTO}"/>
          <text x="${2 * PX}" y="-${ALTO - 4}" style="fill:#888;stroke:none;font-size:9px">ventana: hoy hasta hace 27 días</text>
          <g class="barras"></g>
        </svg>
        <figcaption>Cada barra es un uso de QPU; su altura son sus segundos y su
        posición, hace cuántos días ocurrió.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const barras = root.querySelector(".barras");
  for (const [a, s] of usos) {
    const b = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    b.setAttribute("y", -(s / TOPE) * ALTO);
    b.setAttribute("width", PX * 0.7);
    b.setAttribute("height", (s / TOPE) * ALTO);
    b.dataset.edad = a;
    b.dataset.seg = s;
    barras.appendChild(b);
  }

  function draw() {
    const d = Number(slider.value);
    let gastado = 0;
    for (const b of barras.children) {
      const edad = Number(b.dataset.edad) + d;
      const dentro = edad <= 27;
      if (dentro) gastado += Number(b.dataset.seg);
      b.setAttribute("x", edad * PX);
      b.setAttribute(
        "style",
        dentro ? "fill:var(--leapfrog);opacity:.85" : "fill:#888;opacity:.25",
      );
    }
    root.querySelector("output").value = `${d} días`;
    root.querySelector(".readout").textContent =
      `consumidos ${gastado} s de ${TOPE} s → quedan ${TOPE - gastado} s`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
