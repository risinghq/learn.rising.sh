from qiskit import QuantumCircuit


def prepare(k, n):
    qc = QuantumCircuit(n)
    for qubit, bit in enumerate(format(k, "b")):
        if bit == "1":
            qc.x(qubit)
    return qc
