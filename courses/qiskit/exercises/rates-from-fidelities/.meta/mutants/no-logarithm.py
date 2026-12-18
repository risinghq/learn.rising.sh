import numpy as np
from qiskit.quantum_info import Pauli


def rates(fidelities: dict[str, float], terms: list[str]) -> dict[str, float]:
    matrix = [[float(Pauli(p).anticommutes(Pauli(t))) for t in terms] for p in fidelities]
    side = (1 - np.array(list(fidelities.values()))) / 2
    return dict(zip(terms, map(float, np.linalg.lstsq(matrix, side)[0]), strict=True))
