from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Operator, Pauli


def variant(before):
    """A CX with the Pauli `before` (a string like "XZ") before it and another Pauli after it."""
    before = Pauli(before)
    after = before  # TODO: the Pauli that keeps the ideal operation
    qc = QuantumCircuit(2)
    qc.append(before.to_instruction(), [0, 1])
    qc.cx(0, 1)
    qc.append(after.to_instruction(), [0, 1])
    return qc


for label in ("IX", "ZI", "YY"):
    print(label, "→ equals a CX:", Operator(variant(label)).equiv(Operator(CXGate())))
