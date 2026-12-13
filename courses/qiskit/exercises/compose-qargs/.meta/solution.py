import numpy as np
from qiskit.quantum_info import Operator, Pauli

big = Operator(np.eye(8))
placed = big.compose(Operator(Pauli("XZ")), qargs=[2, 1])

print(placed.to_matrix().shape)
