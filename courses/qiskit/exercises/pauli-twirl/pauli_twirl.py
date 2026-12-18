import numpy as np
from qiskit.circuit.library import RXGate

PAULIS = {
    "I": np.eye(2),
    "X": np.array([[0, 1], [1, 0]]),
    "Y": np.array([[0, -1j], [1j, 0]]),
    "Z": np.array([[1, 0], [0, -1]]),
}


def pauli_probabilities(error):
    """The Pauli channel that twirling makes of the 2x2 unitary `error`."""
    probabilities = {}
    for name, pauli in PAULIS.items():
        probabilities[name] = 0.0  # TODO: the probability of this Pauli
    return probabilities


for name, p in pauli_probabilities(RXGate(0.1).to_matrix()).items():
    print(name, round(p, 4))
