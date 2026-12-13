import functools

from qiskit import QuantumCircuit
from qiskit.circuit.library import DiagonalGate, grover_operator

from noisy_fidelity import fidelity as learner_fidelity


def grover(marked):
    qc = QuantumCircuit(3)
    qc.h([0, 1, 2])
    flags = [1] * 8
    flags[marked] = -1
    return qc.compose(grover_operator(DiagonalGate(flags)))


@functools.cache
def fidelity(marked, level):
    return learner_fidelity(grover(marked), level)


def test_fidelity_is_between_0_and_1():
    f = fidelity(7, 3)
    assert isinstance(f, float) and 0 < f <= 1, f"`fidelity` returns {f}: it must be a number between 0 and 1."


def test_level_3_gets_close_to_the_ideal_distribution():
    f = fidelity(7, 3)
    assert f > 0.97, f"With level = 3, `fidelity` returns {f:.3f}."


def test_level_0_is_noisier():
    f = fidelity(2, 0)
    assert 0.85 < f < 0.97, f"With marked state 2 and level = 0, `fidelity` returns {round(f, 3)}."
