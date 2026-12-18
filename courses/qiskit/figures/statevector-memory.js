// A state vector needs 2^n amplitudes of 16 bytes. The slider picks the number
// of qubits; the bar is on a logarithmic scale and the marks are two memory
// references.
export default function mount(root) {
  const MAX = 60;
  root.innerHTML = `
    <label>qubits = <output></output>
      <input type="range" min="2" max="${MAX}" step="1" value="28"></label>
    <div class="plots">
      <figure>
        <svg viewBox="0 0 ${MAX} 10" preserveAspectRatio="none" role="img" aria-label="State vector memory on a logarithmic scale">
          <path class="axis" d="M0 9.5H${MAX}"/>
          <rect class="bar" x="0" y="0" height="9" style="fill:var(--leapfrog)"/>
          <path class="axis" d="M28 0V9"/><path class="axis" d="M46 0V9"/>
        </svg>
        <figcaption>Logarithmic scale. The marks: 28 qubits = 4 GB of amplitudes and 46 qubits = 1 PB. Qiskit's peak use is about three times the vector.</figcaption>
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
    readout.textContent = `2^${n} amplitudes × 16 bytes = ${fmt(2 ** n * 16)} of memory`;
  };
  slider.addEventListener("input", draw);
  draw();
}
