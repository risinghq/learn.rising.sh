from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit.circuit.library import FullAdderGate


def add(x, y):
    a = QuantumRegister(4, "a")
    b = QuantumRegister(4, "b")
    cout = QuantumRegister(1, "cout")
    qregs = [QuantumRegister(1, "cin"), a, b, cout]
    res = ClassicalRegister(5, "res")
    qc = QuantumCircuit(*qregs, res)
    qc.initialize(x, a)
    qc.initialize(y, b)
    qc.append(FullAdderGate(4), qc.qubits)
    qc.measure([*a, *cout], res)
    return qc
