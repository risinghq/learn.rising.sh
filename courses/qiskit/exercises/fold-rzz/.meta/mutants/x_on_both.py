from math import pi

from qiskit import QuantumCircuit


def fold_rzz(theta: float) -> QuantumCircuit:
    circuit = QuantumCircuit(2)
    turns = round(theta / pi)
    angle = theta - turns * pi
    if turns % 2:
        circuit.z([0, 1])
    if angle < 0:
        circuit.x([0, 1])
    circuit.rzz(abs(angle), 0, 1)
    if angle < 0:
        circuit.x([0, 1])
    return circuit
