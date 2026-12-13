from qiskit import QuantumCircuit
from qiskit.circuit import ClassicalRegister, QuantumRegister


def x_if_11():
    qr, cr = QuantumRegister(2, "q"), ClassicalRegister(2, "c")
    qc = QuantumCircuit(qr, cr)
    qc.h([0, 1])
    qc.measure(qr, cr)
    # TODO: apply an X to qubit 0 only if 11 was measured.
    return qc
