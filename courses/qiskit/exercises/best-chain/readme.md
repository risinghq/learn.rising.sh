# Best chain of qubits

Write `best_chain(backend, k)`: it returns `k` distinct qubits, joined by
consecutive `cz` gates, with the least total error. `backend.target['cz']` holds
the neighbours and their `.error`.
