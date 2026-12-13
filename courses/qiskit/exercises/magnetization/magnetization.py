from qiskit.quantum_info import SparsePauliOp


def magnetization(n, axis="Z"):
    terms = []
    # TODO: fill `terms` with the triples that from_sparse_list takes
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


print(magnetization(4))
