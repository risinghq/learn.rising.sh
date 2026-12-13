from qiskit.quantum_info import SparsePauliOp


def magnetization(n, axis="Z"):
    terms = []
    for i in range(n):
        terms.append((axis, [i], 1 / n))
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


print(magnetization(4))
