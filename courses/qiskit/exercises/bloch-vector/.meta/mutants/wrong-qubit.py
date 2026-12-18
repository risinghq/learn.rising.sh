from qiskit.quantum_info import Pauli, partial_trace


def bloch_vector(state, qubit):
    alone = partial_trace(state, [qubit]) if state.num_qubits > 1 else state
    return [float(alone.expectation_value(Pauli(p)).real) for p in "XYZ"]
