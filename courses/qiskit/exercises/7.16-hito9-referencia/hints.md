# Pistas

1. Construye `H = J·sum(ZZ) + h·sum(X)` y `M = sum(Z) / n` como `SparsePauliOp`.
2. Usa `expm(-1j * H * dt)` y empieza con el estado `|0…0⟩`.
3. Evalúa `⟨M⟩` antes de cada evolución y devuelve `pasos + 1` valores.
