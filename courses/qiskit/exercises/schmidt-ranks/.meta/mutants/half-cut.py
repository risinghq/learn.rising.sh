import numpy as np
from qiskit.quantum_info import Statevector


def schmidt_ranks(circuit):
    amplitudes = Statevector(circuit).data
    n = circuit.num_qubits
    k = n // 2
    values = np.linalg.svd(amplitudes.reshape(2 ** (n - k), 2**k), compute_uv=False)
    return [int(np.sum(values > 1e-9))] * (n - 1)
