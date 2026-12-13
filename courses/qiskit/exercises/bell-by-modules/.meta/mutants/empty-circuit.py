from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate, HGate
from qiskit.quantum_info import Statevector


def bell():
    qc = QuantumCircuit(2)
    qc.append(HGate(), [0])
    qc.append(CXGate(), [0, 1])
    return qc


def probabilities(qc):
    return dict(Statevector(qc).probabilities_dict())


def to_basis(qc):
    out = QuantumCircuit(qc.num_qubits, qc.num_clbits)
    for k in range(qc.num_qubits):
        out.sx(k)
    for k in range(qc.num_qubits - 1):
        out.cz(k, k + 1)
    return out
