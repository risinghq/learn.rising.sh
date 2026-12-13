// Click a qubit to change its value: the string Qiskit prints, the integer
// and the statevector index show that bit 0 goes on the right and is worth 2^0.
(() => {
  const root = document.getElementById("figure-04-bit-order");
  const bits = [0, 0, 0];
  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:1.5rem;align-items:center">
      <div class="qubits"></div>
      <div>
        <div class="string" style="font:1.8rem ui-monospace,monospace"></div>
        <p class="num" style="margin:.4rem 0 0"></p>
      </div>
    </div>`;
  const buttons = bits.map((_, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.cssText =
      "display:block;width:4.5rem;margin:.25rem 0;font:1.05rem ui-monospace,monospace;cursor:pointer";
    b.addEventListener("click", () => {
      bits[k] ^= 1;
      draw();
    });
    root.querySelector(".qubits").appendChild(b);
    return b;
  });
  function draw() {
    buttons.forEach((b, k) => {
      b.textContent = `q${k} = ${bits[k]}`;
    });
    root.querySelector(".string").innerHTML = `'${[2, 1, 0]
      .map(
        (k) =>
          `<span style="display:inline-block;text-align:center;margin:0 .12em">` +
          `${bits[k]}<br><small style="font-size:.7rem">q<sub>${k}</sub></small></span>`,
      )
      .join("")}'`;
    const n = bits[0] + 2 * bits[1] + 4 * bits[2];
    root.querySelector(".num").textContent =
      `integer ${n} · amplitude at index ${n} of the statevector`;
  }
  draw();
})();
