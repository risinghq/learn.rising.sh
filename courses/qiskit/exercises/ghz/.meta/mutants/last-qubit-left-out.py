from qiskit import QuantumCircuit


def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    for k in range(n - 2):
        qc.cx(k, k + 1)
    qc.measure_all()
    return qc
