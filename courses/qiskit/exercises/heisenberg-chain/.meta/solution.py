import numpy as np
from qiskit.quantum_info import SparsePauliOp


def heisenberg(n):
    terms = []
    for i in range(n - 1):
        for string in ("XX", "YY", "ZZ"):
            terms.append((string, [i, i + 1], 1))
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


print(np.sort(np.linalg.eigvalsh(heisenberg(2).to_matrix())))
