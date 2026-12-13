from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

from cancel_pairs import pm_level0

FEZ = FakeFez()


def learner_ops(circuit):
    return dict(pm_level0.run(circuit).count_ops())


def plain(circuit):
    return dict(generate_preset_pass_manager(0, backend=FEZ, seed_transpiler=1).run(circuit).count_ops())


def build(with_s, with_h):
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 1)
    if with_s:
        qc.s(1)
        qc.sdg(1)
    if with_h:
        qc.h(2)
        qc.h(2)
    qc.cx(1, 2)
    return qc


def stripped():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.cx(0, 1)
    qc.cx(1, 2)
    return qc


def test_circuit_with_pairs_gives_the_same_as_one_without():
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.s(0)
    qc.sdg(0)
    qc.cx(0, 1)
    qc.h(1)
    qc.h(1)
    qc.x(1)
    ref = QuantumCircuit(2)
    ref.h(0)
    ref.cx(0, 1)
    ref.x(1)
    got = learner_ops(qc)
    assert got == plain(ref), f"The gates that come out are {got}."


def test_s_pairs_only():
    got = learner_ops(build(True, False))
    assert got == plain(stripped()), f"With pairs = «S, S†» the gates that come out are {got}."


def test_h_pairs_only():
    got = learner_ops(build(False, True))
    assert got == plain(stripped()), f"With pairs = «H, H» the gates that come out are {got}."
