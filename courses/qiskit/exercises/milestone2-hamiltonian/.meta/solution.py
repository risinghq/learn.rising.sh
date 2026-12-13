from qiskit.quantum_info import SparsePauliOp


def hamiltonian(n, J, h):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)]
    terms += [("X", [i], h) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)
