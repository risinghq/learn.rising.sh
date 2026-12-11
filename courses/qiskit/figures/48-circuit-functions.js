// El sobrecosto de QPU de QESEM crece como a·e^(alfa·Va)/eps^2 + b: pedir la
// mitad de error cuadruplica la parte variable. Los deslizadores mueven la
// precision eps y el volumen activo Va (con la infidelidad ya incorporada).
(() => {
  const A = 0.004,
    ALFA = 0.35,
    B = 60;
  const EPS_MIN = 0.005,
    EPS_MAX = 0.05;
  const tqpu = (eps, va) => (A * Math.exp(ALFA * va)) / (eps * eps) + B;
  const Y_HI = Math.log10(tqpu(EPS_MIN, 14));
  const Y_LO = Math.log10(B);
  const H = Y_HI - Y_LO;
  const root = document.getElementById("figure-48-circuit-functions");
  root.innerHTML = `
    <label>ε = <output class="epsv"></output>
      <input class="e" type="range" min="${EPS_MIN}" max="${EPS_MAX}" step="0.001" value="0.02"></label>
    <label>volumen activo = <output class="vav"></output>
      <input class="v" type="range" min="0" max="14" step="1" value="10"></label>
    <div class="plots">
      <figure>
        <svg viewBox="${EPS_MIN} 0 ${EPS_MAX - EPS_MIN} ${H}" preserveAspectRatio="none"
             role="img" aria-label="Tiempo de QPU en escala logarítmica frente a la precision">
          <path class="leapfrog" d=""/>
          <path class="exact mark" d=""/>
        </svg>
        <figcaption>Tiempo de QPU (escala logarítmica) frente a la precisión ε,
          para el volumen activo elegido.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const eps = root.querySelector(".e");
  const va = root.querySelector(".v");
  const curve = root.querySelector(".leapfrog");
  const mark = root.querySelector(".mark");

  function draw() {
    const e = Number(eps.value);
    const v = Number(va.value);
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const x = EPS_MIN + (i / 200) * (EPS_MAX - EPS_MIN);
      pts.push(`${x.toFixed(4)} ${(Y_HI - Math.log10(tqpu(x, v))).toFixed(4)}`);
    }
    curve.setAttribute("d", `M${pts.join(" ")}`);
    mark.setAttribute("d", `M${e} 0V${H}`);
    root.querySelector(".epsv").value = e.toFixed(3);
    root.querySelector(".vav").value = v;
    const t = tqpu(e, v);
    const total = t < 600 ? `${t.toFixed(0)} s` : `${(t / 60).toFixed(1)} min`;
    root.querySelector(".readout").textContent =
      `T_QPU ≈ ${total} (parte fija ${B} s)`;
  }
  eps.addEventListener("input", draw);
  va.addEventListener("input", draw);
  draw();
})();
