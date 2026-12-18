from qiskit import QuantumCircuit


def fold_rzz(theta: float) -> QuantumCircuit:
    circuit = QuantumCircuit(2)
    # TODO: keep the angle in [0, π/2]
    circuit.rzz(theta, 0, 1)
    return circuit
