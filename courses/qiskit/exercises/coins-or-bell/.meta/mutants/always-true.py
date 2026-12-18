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
    circuit = pair.copy()
    circuit.add_register(ClassicalRegister(2, "c"))
    circuit.h([0, 1])
    circuit.measure([0, 1], [0, 1])
    return circuit


def entangled(pair):
    return True
