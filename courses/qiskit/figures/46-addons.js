// OBP traslada las últimas capas del circuito al observable: cada capa
// absorbida baja la profundidad en uno y el observable crece. La cadena es la
// de la lección: seis espines, cuatro pasos y doce capas.
(() => {
  const TERMS = [6, 12, 16, 26, 64, 86, 150, 330, 370, 461, 615, 663, 774];
  const MAX_TERMS = TERMS[TERMS.length - 1];
  const MAX_DEPTH = TERMS.length - 1;
  const root = document.getElementById("figure-46-addons");
  root.innerHTML = `
    <label>capas absorbidas = <output></output>
      <input type="range" min="0" max="${MAX_DEPTH}" step="1" value="4"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 100 24" preserveAspectRatio="none" role="img"
             aria-label="Términos del observable y profundidad del circuito">
          <rect class="terms" x="0" y="2" height="8" style="fill:var(--leapfrog)"/>
          <rect class="depth" x="0" y="14" height="8" style="fill:#888"/>
        </svg>
        <figcaption>Arriba, términos de Pauli del observable (a escala de ${MAX_TERMS}).
          Abajo, profundidad del circuito (de ${MAX_DEPTH}).</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const terms = root.querySelector(".terms");
  const depth = root.querySelector(".depth");

  function draw() {
    const k = Number(slider.value);
    root.querySelector("output").value = k;
    terms.setAttribute("width", ((100 * TERMS[k]) / MAX_TERMS).toFixed(2));
    depth.setAttribute(
      "width",
      ((100 * (MAX_DEPTH - k)) / MAX_DEPTH).toFixed(2),
    );
    root.querySelector(".readout").textContent =
      `${TERMS[k]} términos · profundidad ${MAX_DEPTH - k}`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
