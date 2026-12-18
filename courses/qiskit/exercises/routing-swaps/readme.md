# Count the SWAPs a layout costs

Complete `routing_swaps(n, steps, layout)`. Transpile
`chain(n, 1.0, 0.5, 0.1, steps)` for `FakeFez` at level 2 with
`seed_transpiler=1`, placing virtual qubit `i` on physical qubit `layout[i]`.
Each step of the chain needs $2 (n - 1)$ CZ, and each SWAP that routing inserts
adds 3 more. Return the number of SWAPs.
