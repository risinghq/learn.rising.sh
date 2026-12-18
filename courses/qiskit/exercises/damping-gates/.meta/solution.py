from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Pauli


def damping_cx(circuit, label):
    pauli = Pauli(label)
    count = 0
    for ins in reversed(circuit.data):
        if ins.operation.name != "cx":
            continue
        pair = [circuit.find_bit(q).index for q in ins.qubits]
        if any(pauli.z[q] or pauli.x[q] for q in pair):
            count += 1
        pauli = pauli.evolve(CXGate(), qargs=pair)
    return count
