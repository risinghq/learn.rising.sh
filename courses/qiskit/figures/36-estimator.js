// La desigualdad CHSH sobre un estado de Bell con una rotación RY(θ):
// S(θ) = ⟨ZZ⟩ - ⟨ZX⟩ + ⟨XZ⟩ + ⟨XX⟩ = 2cosθ - 2sinθ. La cota clásica es |S| ≤ 2.
(() => {
  const END = 2 * Math.PI;
  const root = document.getElementById("figure-36-estimator");
  root.innerHTML = `
    <label>θ = <output></output>
      <input type="range" min="0" max="${END}" step="0.05" value="2.35"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 -3.4 ${END} 6.8" preserveAspectRatio="none" role="img"
             aria-label="S(θ) frente a la cota clásica">
          <path class="axis" d="M0 0H${END}"/>
          <path class="exact" d="M0 -2H${END}M0 2H${END}"/>
          <path class="leapfrog"/>
          <circle class="dot" r="0.07" style="stroke:var(--leapfrog);stroke-width:3px"/>
        </svg>
        <figcaption>S(θ) para θ de 0 a 2π. A trazos, la cota clásica |S| = 2.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const curve = [];
  for (let n = 0; n <= 200; n++) {
    const t = (n / 200) * END;
    curve.push([t, -(2 * Math.cos(t) - 2 * Math.sin(t))]);
  }
  root.querySelector(".leapfrog").setAttribute("d", `M${curve.join(" ")}`);

  function draw() {
    const t = Number(slider.value);
    const s = 2 * Math.cos(t) - 2 * Math.sin(t);
    root.querySelector("output").value = `${t.toFixed(2)} rad`;
    root.querySelector(".dot").setAttribute("cx", t);
    root.querySelector(".dot").setAttribute("cy", -s);
    const verdict =
      Math.abs(s) > 2 ? "viola la cota clásica" : "dentro de la cota";
    root.querySelector(".readout").textContent =
      `S = ${s.toFixed(2)} → ${verdict}`;
  }
  slider.addEventListener("input", draw);
  draw();
})();
