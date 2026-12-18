from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister


def bounded_retry(angle, tries):
    circuit = QuantumCircuit(QuantumRegister(1, "q"), ClassicalRegister(1, "c"))
    # TODO: at most `tries` attempts, and leave the loop after the first 1
    return circuit
