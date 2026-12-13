# Hints

1. Build `H = J·sum(ZZ) + h·sum(X)` and `M = sum(Z) / n` as `SparsePauliOp`.
2. Use `expm(-1j * H * dt)` and start from the state `|0…0⟩`.
3. Evaluate `⟨M⟩` before each evolution and return `steps + 1` values.
