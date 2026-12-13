from qiskit import QuantumCircuit, transpile
from qiskit.quantum_info import Operator

from circuits import operator

from my_backend import MyBackend


def isa(circuit, seed=1):
    return transpile(circuit, MyBackend(), seed_transpiler=seed)


def ghz(order):
    qc = QuantumCircuit(3)
    qc.h(order[0])
    qc.cx(order[0], order[1])
    qc.cx(order[1], order[2])
    return qc


def test_a_cx_between_the_ends_needs_no_swap():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 2)
    ops = sorted(isa(qc).count_ops())
    assert ops == ["cz", "rz", "sx"], f"The gates that come out are {ops}."


def test_a_3_qubit_ghz_fits_the_chain_without_swap():
    ops = sorted(isa(ghz((0, 1, 2))).count_ops())
    assert "swap" not in ops and "cz" in ops, f"The gates that come out are {ops}."


def test_only_chain_pairs():
    pairs = sorted(MyBackend().target["cz"])
    assert all(abs(a - b) == 1 for a, b in pairs) and len(pairs) >= 2, f"`MyBackend` allows cz on the pairs {pairs}."


def test_other_orders():
    for order in ((2, 1, 0), (1, 0, 2), (1, 2, 0)):
        qc = ghz(order)
        out = isa(qc, 3)
        names = sorted(set(out.count_ops()))
        assert set(names) <= {"cz", "rz", "sx", "x"}, f"With order = {order} the gates that come out are {names}."
        assert operator(out).equiv(Operator(qc)), f"With order = {order} the transpiled circuit changes operator."
