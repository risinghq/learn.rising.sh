from math import pi

import pytest
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

from bloch_vector import bloch_vector


def state_of(n, build):
    qc = QuantumCircuit(n)
    build(qc)
    return Statevector(qc)


def check(state, qubit, expected, case):
    got = bloch_vector(state, qubit)
    assert len(got) == 3, (
        f"For {case}, `bloch_vector` returns {got}; it should be a list [x, y, z]."
    )
    assert got == pytest.approx(expected, abs=1e-6), (
        f"For {case}, qubit {qubit} gives {[round(v, 3) for v in got]}; expected {expected}."
    )


def test_plus_points_along_x():
    check(state_of(2, lambda qc: qc.h(0)), 0, [1, 0, 0], "an H on qubit 0 of two")


def test_phase_turns_the_arrow_to_y():
    def build(qc):
        qc.h(0)
        qc.s(0)

    check(state_of(1, build), 0, [0, 1, 0], "an H then an S on one qubit")


def test_qubit_zero_is_the_rightmost_character():
    flipped = state_of(3, lambda qc: qc.x(0))
    check(flipped, 0, [0, 0, -1], "an X on qubit 0 of three")
    check(flipped, 2, [0, 0, 1], "an X on qubit 0 of three")


def test_bell_pair_has_no_arrow():
    def build(qc):
        qc.h(0)
        qc.cx(0, 1)

    check(state_of(2, build), 1, [0, 0, 0], "the Bell state")


def test_partial_entanglement_shortens_the_arrow():
    def build(qc):
        qc.ry(pi / 3, 0)
        qc.cx(0, 1)

    check(state_of(2, build), 0, [0, 0, 0.5], "cos 30° |00⟩ + sin 30° |11⟩")
