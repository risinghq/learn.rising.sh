from qiskit.circuit.library import n_local

cheap = n_local(4, "ry", "cz", reps=1, entanglement="full")
