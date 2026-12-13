import numpy as np
from qiskit.quantum_info import SparsePauliOp


def heisenberg(n):
    terms = []
    # TODO: fill `terms` with the triples that from_sparse_list takes
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


print(np.sort(np.linalg.eigvalsh(heisenberg(2).to_matrix())))
