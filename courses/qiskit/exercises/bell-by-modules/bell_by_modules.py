from qiskit import QuantumCircuit


def bell():
    # TODO: return the two-qubit Bell circuit, built with HGate and CXGate
    return QuantumCircuit(2)


def probabilities(qc):
    # TODO: return the probability dictionary of the state of qc
    return {}


def to_basis(qc):
    # TODO: return qc transpiled to rz, sx and cz, with the qubits in a line
    return qc
