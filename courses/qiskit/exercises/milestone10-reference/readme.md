# Milestone 10: the exact curve

Complete `curves(n, J, h, T, steps)`: it returns `(exact, trotter)`, two lists
of ⟨M⟩ at `t = k·T/steps` for `k = 0, …, steps`. The Trotter curve is already
there. The exact one is missing: it evolves `|0…0⟩` with `exp(-i H t)`.
