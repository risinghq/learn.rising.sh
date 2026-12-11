// La memoria que pide un vector de estado crece como 2^n amplitudes de 16
// bytes. El deslizador elige el número de qubits; la barra va en escala
// logarítmica y las marcas son dos referencias de memoria.
(() => {
  const MAX = 60;
  const root = document.getElementById("figure-14-simular-exacto");
  root.innerHTML = `
    <label>qubits = <output></output>
      <input type="range" min="2" max="${MAX}" step="1" value="27"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${MAX} 10" preserveAspectRatio="none" role="img" aria-label="Memoria del vector de estado en escala logarítmica">
          <path class="axis" d="M0 9.5H${MAX}"/>
          <rect class="bar" x="0" y="0" height="9" style="fill:var(--leapfrog)"/>
          <path class="axis" d="M27 0V9"/><path class="axis" d="M46 0V9"/>
        </svg>
        <figcaption>Escala logarítmica. Las marcas: 27 qubits ≈ 4 GB y 46 qubits ≈ 1 PB.</figcaption>
      </figure>
    </div>
    <p class="readout"></p>`;

  const slider = root.querySelector("input");
  const output = root.querySelector("output");
  const bar = root.querySelector(".bar");
  const readout = root.querySelector(".readout");
  const UNITS = ["B", "KB", "MB", "GB", "TB", "PB", "EB"];
  const fmt = (bytes) => {
    let unit = 0;
    while (bytes >= 1024 && unit < UNITS.length - 1) {
      bytes /= 1024;
      unit++;
    }
    return `${bytes.toFixed(bytes >= 10 ? 0 : 1)} ${UNITS[unit]}`;
  };
  const draw = () => {
    const n = Number(slider.value);
    output.value = n;
    bar.setAttribute("width", n);
    readout.textContent = `2^${n} amplitudes × 16 bytes = ${fmt(2 ** n * 16)} de memoria`;
  };
  slider.addEventListener("input", draw);
  draw();
})();
