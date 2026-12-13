from qiskit import QuantumCircuit
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

from isa_belem import to_isa


def outside_chip(isa):
    backend = FakeBelemV2()
    neighbors = {tuple(edge) for edge in backend.coupling_map.get_edges()}
    outside = []
    for inst in isa.data:
        qubits = tuple(isa.find_bit(q).index for q in inst.qubits)
        if inst.operation.name not in backend.operation_names:
            outside.append(inst.operation.name)
        elif len(qubits) == 2 and qubits not in neighbors:
            outside.append(f"{inst.operation.name} {qubits[0]}-{qubits[1]}")
    return sorted(set(outside))


def with_cnots(n, pairs):
    qc = QuantumCircuit(n)
    qc.h(0)
    for control, target in pairs:
        qc.cx(control, target)
    return qc


def test_two_qubit_bell_uses_chip_gates():
    outside = outside_chip(to_isa(with_cnots(2, [(0, 1)])))
    assert not outside, f"With a 2-qubit Bell, `to_isa` leaves {outside} outside the chip."


def test_cnot_between_distant_qubits():
    outside = outside_chip(to_isa(with_cnots(3, [(0, 1), (0, 2)])))
    assert not outside, f"With a CNOT between qubits 0 and 2, `to_isa` leaves {outside} outside the chip."


def test_five_qubits():
    outside = outside_chip(to_isa(with_cnots(5, [(0, 1), (0, 2), (0, 3), (0, 4)])))
    assert not outside, f"With a 5-qubit circuit, `to_isa` leaves {outside} outside the chip."
