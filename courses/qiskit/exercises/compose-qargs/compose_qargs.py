import numpy as np
from qiskit.quantum_info import Operator, Pauli

big = Operator(np.eye(8))
placed = big.compose(Operator(Pauli("XZ")), qargs=[0, 2])  # TODO: change qargs

print(placed.to_matrix().shape)
