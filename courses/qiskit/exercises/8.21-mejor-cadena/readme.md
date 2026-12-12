# Mejor cadena de qubits

Escribe `mejor_cadena(backend, k)`: devuelve `k` qubits distintos, unidos por
`cz` consecutivas, cuyo error total sea mínimo. `backend.target['cz']` contiene
los vecinos y su `.error`.
