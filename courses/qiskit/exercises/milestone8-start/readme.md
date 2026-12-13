# Milestone 8: exact against Trotter

Complete `start(n, J, h, dt, steps)`: it returns
`{"exact": …, "trotter": …, "depth": …}` with the exact ⟨M⟩ at `t = dt·steps`,
the ⟨M⟩ of the Trotter chain, and the depth of that chain transpiled for
`FakeFez`. Only the exact evolution of the state `psi` is missing.
