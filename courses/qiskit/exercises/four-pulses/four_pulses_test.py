import numpy as np
from qiskit.quantum_info import Operator

from four_pulses import base, isa, sequence_pulses, with_sequence, x_pulses


def overlap_with_isa():
    ua, ub = Operator(isa).data, Operator(with_sequence).data
    return round(float(abs(np.trace(ua.conj().T @ ub)) / ua.shape[0]), 6)


def test_double_the_pulses_of_xx():
    assert sequence_pulses == 2 * base, (
        f"`sequence_pulses` is {sequence_pulses}, and with XX {base} are added."
    )


def test_value_is_what_the_circuit_has():
    n = x_pulses(with_sequence) - x_pulses(isa)
    assert sequence_pulses == n, (
        f"`sequence_pulses` is {sequence_pulses} but `with_sequence` adds {n} X pulses."
    )


def test_same_operation():
    overlap = overlap_with_isa()
    assert overlap == 1.0, (
        f"With your `sequence`, `with_sequence` overlaps `isa` by {overlap}: it does not do the same operation."
    )
