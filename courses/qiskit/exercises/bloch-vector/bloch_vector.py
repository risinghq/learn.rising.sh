from qiskit import QuantumCircuit
from qiskit.quantum_info import Pauli, Statevector, partial_trace


def bloch_vector(state, qubit):
    """Return [x, y, z], the Bloch vector of `qubit` in `state`."""
    # TODO: trace out the other qubits and take the expectation of X, Y and Z
    return []


bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
print(bloch_vector(Statevector(bell), 0))
