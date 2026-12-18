from qiskit.quantum_info import Pauli


def bloch_vector(state, qubit):
    labels = ["I" * qubit + p + "I" * (state.num_qubits - qubit - 1) for p in "XYZ"]
    return [float(state.expectation_value(Pauli(label)).real) for label in labels]
