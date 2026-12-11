# Pistas

1. Calcula primero qué bits pasaron, igual que en node.
2. Una arista se satisface con `paso[:, a] | paso[:, b]`.
3. Empieza con todo verdadero y aplica `&=` por cada arista.
