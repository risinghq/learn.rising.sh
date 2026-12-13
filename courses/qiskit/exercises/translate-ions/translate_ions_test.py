from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator

from translate_ions import translate

IONS = {"rx", "ry", "rxx"}


def hcx():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.cx(1, 0)
    return qc


def three_qubits():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 1)
    qc.cz(1, 2)
    qc.swap(0, 2)
    qc.s(1)
    return qc


def hcz():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.h(1)
    qc.cz(0, 1)
    qc.ry(0.4, 1)
    return qc


def test_only_rx_ry_and_rxx_are_left():
    names = sorted(translate.run(hcx()).count_ops())
    assert set(names) <= IONS and "rxx" in names, f"The gates left are {names}."


def test_the_operator_does_not_change():
    out = translate.run(hcx())
    assert Operator(out).equiv(Operator(hcx())), "The translated circuit has a different operator."


def test_three_qubits():
    qc = three_qubits()
    out = translate.run(qc)
    names = sorted(out.count_ops())
    assert set(names) <= IONS, f"With circuit = three_qubits the gates left are {names}."
    assert Operator(out).equiv(Operator(qc)), "With circuit = three_qubits the operator changes."


def test_other_circuit():
    qc = hcz()
    out = translate.run(qc)
    names = sorted(out.count_ops())
    assert set(names) <= IONS, f"With circuit = hcz the gates left are {names}."
    assert Operator(out).equiv(Operator(qc)), "With circuit = hcz the operator changes."
