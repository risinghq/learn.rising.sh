from qiskit.quantum_info import SparsePauliOp


def heisenberg(n):
    terms = [("ZZ", [i, i + 1], 3) for i in range(n - 1)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)
