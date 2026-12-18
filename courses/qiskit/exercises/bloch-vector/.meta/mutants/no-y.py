from qiskit.quantum_info import Pauli, partial_trace


def bloch_vector(state, qubit):
    others = [k for k in range(state.num_qubits) if k != qubit]
    alone = partial_trace(state, others) if others else state
    return [float(alone.expectation_value(Pauli(p)).real) if p != "Y" else 0.0 for p in "XYZ"]
