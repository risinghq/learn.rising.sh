from qiskit import QuantumCircuit
from qiskit.quantum_info import Operator
from qiskit.transpiler import PassManager

from swap_to_cx import SwapToCx


def run(circuit):
    return PassManager([SwapToCx()]).run(circuit)


def with_swaps(pairs, n=3):
    qc = QuantumCircuit(n)
    qc.h(0)
    for a, b in pairs:
        qc.swap(a, b)
        qc.cx(b, (b + 1) % n)
    return qc


def test_no_swap_and_same_operator():
    qc = with_swaps([(0, 1), (1, 2)])
    out = run(qc)
    ops = dict(out.count_ops())
    assert "swap" not in ops and Operator(out).equiv(Operator(qc)), f"The gates that come out are {ops}."


def test_three_cx_each():
    qc = with_swaps([(0, 1), (1, 2)])
    ops = dict(run(qc).count_ops())
    assert ops.get("cx", 0) == 8, f"{ops.get('cx', 0)} cx come out."


def test_reversed_arguments():
    for pairs in (((2, 0),), ((1, 0), (2, 1))):
        qc = with_swaps(pairs)
        out = run(qc)
        ops = dict(out.count_ops())
        assert "swap" not in ops and Operator(out).equiv(Operator(qc)), f"With pairs = {pairs} the gates that come out are {ops}."


def test_without_swaps_unchanged():
    qc = QuantumCircuit(3)
    qc.cx(0, 1)
    qc.cz(1, 2)
    out = run(qc)
    assert out == qc, f"With pairs = () the circuit changes: {dict(out.count_ops())}."


def test_wider_circuit():
    qc = with_swaps([(0, 3), (1, 4), (3, 4)], n=5)
    out = run(qc)
    ops = dict(out.count_ops())
    assert "swap" not in ops and Operator(out).equiv(Operator(qc)), f"With n = 5 the gates that come out are {ops}."
