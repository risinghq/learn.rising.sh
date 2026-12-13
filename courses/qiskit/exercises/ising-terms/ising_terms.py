from qiskit.quantum_info import SparsePauliOp

n = 4
interactions = [("ZZ", [i, i + 1], 1) for i in range(n - 1)]
field = [("X", [i], -1) for i in range(n)]
hamiltonian = SparsePauliOp.from_sparse_list(interactions + field, num_qubits=n)

prediction = None  # TODO: your bet: how many terms does hamiltonian have?
# check it with print(len(hamiltonian)) or print(hamiltonian)
