from qiskit.circuit.library import n_local

cheap = n_local(4, "ry", "cz", reps=1, entanglement="linear")
print(cheap.num_parameters, "parameters")
print(cheap.num_nonlocal_gates(), "two-qubit gates")
