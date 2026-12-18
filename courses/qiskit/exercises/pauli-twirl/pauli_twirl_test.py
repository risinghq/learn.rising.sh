import math

from qiskit.circuit.library import HGate, RXGate, RZGate
from qiskit.quantum_info import random_unitary

from pauli_twirl import pauli_probabilities


def rounded(error):
    return {name: round(float(p), 6) for name, p in pauli_probabilities(error).items()}


def test_over_rotation_becomes_a_bit_flip():
    got = rounded(RXGate(0.1).to_matrix())
    want = {
        "I": round(math.cos(0.05) ** 2, 6),
        "X": round(math.sin(0.05) ** 2, 6),
        "Y": 0.0,
        "Z": 0.0,
    }
    assert got == want, f"For RX(0.1), `pauli_probabilities` returns {got}."


def test_phase_error_becomes_a_phase_flip():
    got = rounded(RZGate(0.4).to_matrix())
    want = {
        "I": round(math.cos(0.2) ** 2, 6),
        "X": 0.0,
        "Y": 0.0,
        "Z": round(math.sin(0.2) ** 2, 6),
    }
    assert got == want, f"For RZ(0.4), `pauli_probabilities` returns {got}."


def test_hadamard_splits_between_x_and_z():
    got = rounded(HGate().to_matrix())
    want = {"I": 0.0, "X": 0.5, "Y": 0.0, "Z": 0.5}
    assert got == want, f"For H, `pauli_probabilities` returns {got}."


def test_probabilities_sum_to_one():
    error = random_unitary(2, seed=4).data
    total = round(sum(pauli_probabilities(error).values()), 6)
    assert total == 1.0, (
        f"For a random unitary, the probabilities of `pauli_probabilities` sum to {total}."
    )
