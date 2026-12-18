import numpy as np
from qiskit.quantum_info import Statevector


def schmidt_ranks(circuit):
    amplitudes = Statevector(circuit).data
    n = circuit.num_qubits
    ranks = []
    for k in range(1, n):
        values = np.linalg.svd(amplitudes.reshape(2 ** (n - k), 2**k), compute_uv=False)
        ranks.append(int(np.sum(values > 1e-9)))
    return ranks
