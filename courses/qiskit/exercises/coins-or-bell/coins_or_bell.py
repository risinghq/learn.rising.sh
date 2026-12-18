from qiskit import ClassicalRegister, QuantumCircuit
from qiskit.primitives import StatevectorSampler

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)

coins = QuantumCircuit(3)
coins.h(2)
coins.cx(2, 0)
coins.cx(2, 1)


def in_x_basis(pair):
    return pair.copy()


def entangled(pair):
    return False
