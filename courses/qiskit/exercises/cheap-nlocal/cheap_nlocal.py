from qiskit.circuit.library import n_local

cheap = n_local(4, "ry", "cz")  # TODO: add the missing arguments
print(cheap.num_parameters, "parameters")
print(cheap.num_nonlocal_gates(), "two-qubit gates")
