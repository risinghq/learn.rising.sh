# Schmidt ranks of a state

Write `schmidt_ranks(circuit)`. It returns a list with one entry per cut: entry
`k - 1` is the Schmidt rank between qubits `0..k-1` and qubits `k..n-1`, for `k`
from 1 to `n - 1`. The largest entry is the bond dimension the
`matrix_product_state` method needs to hold the state exactly.
