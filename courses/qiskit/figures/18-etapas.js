// The T-shaped chip from the lesson: choose which physical qubit hosts `a`,
// the center of the star, and see how many of its three `cx` land between
// neighbors.
(() => {
  const root = document.getElementById("figure-18-etapas");
  const pos = [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
    [1, 2],
  ];
  const edges = [
    [0, 1],
    [1, 2],
    [1, 3],
    [3, 4],
  ];
  const names = ["a", "b", "c", "d"];

  const adj = pos.map(() => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const dist = pos.map((_, s) => {
    const d = Array(pos.length).fill(Infinity);
    d[s] = 0;
    const cola = [s];
    while (cola.length) {
      const u = cola.shift();
      for (const v of adj[u])
        if (d[v] === Infinity) {
          d[v] = d[u] + 1;
          cola.push(v);
        }
    }
    return d;
  });

  root.innerHTML = `
    <svg viewBox="-0.9 -0.9 3.8 4.3" style="max-width:19rem" aria-hidden="true">
      ${edges
        .map(
          ([u, v]) =>
            `<line class="axis" x1="${pos[u][0]}" y1="${pos[u][1]}"` +
            ` x2="${pos[v][0]}" y2="${pos[v][1]}"/>`,
        )
        .join("")}
      <g class="cx"></g>
      ${pos
        .map(
          ([x, y], i) => `<g class="q" data-i="${i}" style="cursor:pointer">
        <circle class="halo" cx="${x}" cy="${y}" r="0.46" style="stroke:none"/>
        <circle class="nodo" cx="${x}" cy="${y}" r="0.34"
          style="fill:transparent;stroke:#888"/>
        <text class="letra" x="${x}" y="${y - 0.02}" text-anchor="middle"
          dominant-baseline="central" style="fill:currentColor;stroke:none;font-size:.34px"></text>
        <text x="${x}" y="${y + 0.68}" text-anchor="middle"
          style="fill:#888;stroke:none;font-size:.22px">${i}</text>
      </g>`,
        )
        .join("")}
    </svg>
    <p class="botones" style="display:flex;gap:.4rem;align-items:baseline">
      Poner <b>a</b> en el físico:
      ${pos.map((_, i) => `<button data-i="${i}">${i}</button>`).join("")}
    </p>
    <p class="estado"></p>`;

  const grupos = [...root.querySelectorAll("g.q")];
  const botones = [...root.querySelectorAll("button")];
  const capa = root.querySelector("g.cx");
  const estado = root.querySelector(".estado");

  function colocar(a) {
    // b, c and d go to the three nearest free physical qubits.
    const libres = pos
      .map((_, i) => i)
      .filter((i) => i !== a)
      .toSorted((u, v) => dist[a][u] - dist[a][v] || u - v)
      .slice(0, 3);
    const asign = [a, ...libres];
    let directas = 0;
    capa.innerHTML = libres
      .map((f) => {
        const ok = dist[a][f] === 1;
        if (ok) directas += 1;
        return (
          `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[f][0]}" y2="${pos[f][1]}"` +
          ` style="stroke:var(${ok ? "--leapfrog" : "--euler"});stroke-width:2.5px"` +
          (ok ? "" : ' stroke-dasharray="7 5"') +
          "/>"
        );
      })
      .join("");
    grupos.forEach((g, i) => {
      const k = asign.indexOf(i);
      g.querySelector(".letra").textContent = k >= 0 ? names[k] : "";
      const halo = g.querySelector(".halo");
      halo.style.fill = k === 0 ? "var(--leapfrog)" : "transparent";
      halo.style.fillOpacity = "0.25";
    });
    // A star routed by moving `a` needs at least one SWAP per step of the walk
    // to the degree-3 node: from there every other position is reachable,
    // handling first whatever target sat next to `a` at the start.
    const saltos = dist[a][1];
    estado.innerHTML =
      `<b>a</b> en el físico ${a}: ${directas} de las 3 <code>cx</code> ` +
      (directas === 1 ? "cae" : "caen") +
      ` entre vecinos` +
      (saltos === 0
        ? ": no hace falta ningún SWAP."
        : `: las demás necesitan al menos ${saltos} SWAP.`);
  }

  for (const g of grupos) {
    g.addEventListener("click", () => colocar(Number(g.dataset.i)));
  }
  for (const b of botones) {
    b.addEventListener("click", () => colocar(Number(b.dataset.i)));
  }
  colocar(0);
})();
