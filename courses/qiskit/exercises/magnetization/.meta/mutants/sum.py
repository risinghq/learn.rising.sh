from qiskit.quantum_info import SparsePauliOp


def magnetization(n, axis="Z"):
    terms = [(axis, [i], 1) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)
