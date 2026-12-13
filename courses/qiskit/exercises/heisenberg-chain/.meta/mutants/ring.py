from qiskit.quantum_info import SparsePauliOp


def heisenberg(n):
    terms = []
    for i in range(n):
        for string in ("XX", "YY", "ZZ"):
            terms.append((string, [i, (i + 1) % n], 1))
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)
