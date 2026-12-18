from math import pi

from qiskit import QuantumCircuit


def fold_rzz(theta: float) -> QuantumCircuit:
    circuit = QuantumCircuit(2)
    turns = round(theta / pi)
    angle = theta - turns * pi
    if turns:
        circuit.z([0, 1])
    if angle < 0:
        circuit.x(0)
    circuit.rzz(abs(angle), 0, 1)
    if angle < 0:
        circuit.x(0)
    return circuit
