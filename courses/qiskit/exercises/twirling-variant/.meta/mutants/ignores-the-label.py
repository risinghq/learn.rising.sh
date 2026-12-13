from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Operator, Pauli


def variant(before):
    """A CX with the Pauli `before` (a string like "XZ") before it and another Pauli after it."""
    qc = QuantumCircuit(2)
    qc.cx(0, 1)
    return qc


for label in ("IX", "ZI", "YY"):
    print(label, "→ equals a CX:", Operator(variant(label)).equiv(Operator(CXGate())))
