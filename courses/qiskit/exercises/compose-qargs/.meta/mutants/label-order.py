import numpy as np
from qiskit.quantum_info import Operator, Pauli

big = Operator(np.eye(8))
placed = big.compose(Operator(Pauli("XZ")), qargs=[1, 2])
