// The T-shaped chip from the lesson: choose which physical qubit hosts `a`,
// the center of the star, and see how many of its three `cx` land between
// neighbors.
(() => {
  const root = document.getElementById("figure-18-stages");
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
    const queue = [s];
    while (queue.length) {
      const u = queue.shift();
      for (const v of adj[u])
        if (d[v] === Infinity) {
          d[v] = d[u] + 1;
          queue.push(v);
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
        <circle class="node" cx="${x}" cy="${y}" r="0.34"
          style="fill:transparent;stroke:#888"/>
        <text class="letter" x="${x}" y="${y - 0.02}" text-anchor="middle"
          dominant-baseline="central" style="fill:currentColor;stroke:none;font-size:.34px"></text>
        <text x="${x}" y="${y + 0.68}" text-anchor="middle"
          style="fill:#888;stroke:none;font-size:.22px">${i}</text>
      </g>`,
        )
        .join("")}
    </svg>
    <p class="buttons" style="display:flex;gap:.4rem;align-items:baseline">
      Put <b>a</b> on physical qubit:
      ${pos.map((_, i) => `<button data-i="${i}">${i}</button>`).join("")}
    </p>
    <p class="status"></p>`;

  const groups = [...root.querySelectorAll("g.q")];
  const buttons = [...root.querySelectorAll("button")];
  const layer = root.querySelector("g.cx");
  const status = root.querySelector(".status");

  function place(a) {
    // b, c and d go to the three nearest free physical qubits.
    const free = pos
      .map((_, i) => i)
      .filter((i) => i !== a)
      .toSorted((u, v) => dist[a][u] - dist[a][v] || u - v)
      .slice(0, 3);
    const assigned = [a, ...free];
    let direct = 0;
    layer.innerHTML = free
      .map((f) => {
        const ok = dist[a][f] === 1;
        if (ok) direct += 1;
        return (
          `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[f][0]}" y2="${pos[f][1]}"` +
          ` style="stroke:var(${ok ? "--leapfrog" : "--euler"});stroke-width:2.5px"` +
          (ok ? "" : ' stroke-dasharray="7 5"') +
          "/>"
        );
      })
      .join("");
    groups.forEach((g, i) => {
      const k = assigned.indexOf(i);
      g.querySelector(".letter").textContent = k >= 0 ? names[k] : "";
      const halo = g.querySelector(".halo");
      halo.style.fill = k === 0 ? "var(--leapfrog)" : "transparent";
      halo.style.fillOpacity = "0.25";
    });
    // A star routed by moving `a` needs at least one SWAP per step of the walk
    // to the degree-3 node: from there every other position is reachable,
    // handling first whatever target sat next to `a` at the start.
    const hops = dist[a][1];
    status.innerHTML =
      `<b>a</b> on physical qubit ${a}: ${direct} of the 3 <code>cx</code> ` +
      (direct === 1 ? "lands" : "land") +
      ` between neighbors` +
      (hops === 0
        ? ": no SWAP is needed."
        : `: the others need at least ${hops} SWAP.`);
  }

  for (const g of groups) {
    g.addEventListener("click", () => place(Number(g.dataset.i)));
  }
  for (const b of buttons) {
    b.addEventListener("click", () => place(Number(b.dataset.i)));
  }
  place(0);
})();
