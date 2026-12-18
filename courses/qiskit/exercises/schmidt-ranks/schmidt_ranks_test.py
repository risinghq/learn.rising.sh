import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import efficient_su2

from schmidt_ranks import schmidt_ranks


def ghz(n):
    qc = QuantumCircuit(n)
    qc.h(0)
    for i in range(n - 1):
        qc.cx(i, i + 1)
    return qc


def test_product_state():
    qc = QuantumCircuit(4)
    qc.h(range(4))
    qc.ry(0.3, 2)
    got = schmidt_ranks(qc)
    assert got == [1, 1, 1], f"For H on four qubits, `schmidt_ranks` returns {got}."


def test_ghz():
    got = schmidt_ranks(ghz(5))
    assert got == [2, 2, 2, 2], f"For a 5-qubit GHZ, `schmidt_ranks` returns {got}."


def test_pair_off_center():
    qc = QuantumCircuit(5)
    qc.h(0)
    qc.cx(0, 3)
    got = schmidt_ranks(qc)
    assert got == [2, 2, 2, 1], (
        f"For a Bell pair on qubits 0 and 3 of five, `schmidt_ranks` returns {got}."
    )


def test_entangled_ansatz():
    qc = efficient_su2(8, reps=4, entanglement="full")
    qc = qc.assign_parameters(np.random.default_rng(0).uniform(0, 2 * np.pi, qc.num_parameters))
    got = schmidt_ranks(qc)
    assert got == [2, 4, 8, 16, 8, 4, 2], (
        f"For efficient_su2(8, reps=4) with random angles, `schmidt_ranks` returns {got}."
    )
