from qiskit import QuantumCircuit


def prepare(k, n):
    qc = QuantumCircuit(n)
    for j in range(n):
        if (k >> j) & 1:
            qc.y(j)
    return qc
