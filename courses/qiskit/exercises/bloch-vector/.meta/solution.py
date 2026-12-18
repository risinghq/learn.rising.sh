from qiskit import QuantumCircuit
from qiskit.quantum_info import Pauli, Statevector, partial_trace


def bloch_vector(state, qubit):
    """Return [x, y, z], the Bloch vector of `qubit` in `state`."""
    others = [k for k in range(state.num_qubits) if k != qubit]
    alone = partial_trace(state, others) if others else state
    return [float(alone.expectation_value(Pauli(p)).real) for p in "XYZ"]


bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
print(bloch_vector(Statevector(bell), 0))
