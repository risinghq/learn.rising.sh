from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister


def bounded_retry(angle, tries):
    circuit = QuantumCircuit(QuantumRegister(1, "q"), ClassicalRegister(1, "c"))
    with circuit.for_loop(range(tries + 1)):
        circuit.ry(angle, 0)
        circuit.measure(0, 0)
        with circuit.if_test((circuit.clbits[0], 1)):
            circuit.break_loop()
    return circuit
