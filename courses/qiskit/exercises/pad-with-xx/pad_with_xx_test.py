import numpy as np
from qiskit.circuit.library import XGate
from qiskit.quantum_info import Operator

from pad_with_xx import isa, prediction, with_dd, with_xx

OPTIONS = [0, 2, 8]


def pulses(qc):
    return sum(1 for inst in qc.data if inst.operation.name == "x")


def added():
    return pulses(with_xx) - pulses(isa)


def added_by_xx():
    return pulses(with_dd([XGate(), XGate()])) - pulses(isa)


def overlap_with_isa():
    ua, ub = Operator(isa).data, Operator(with_xx).data
    return round(float(abs(np.trace(ua.conj().T @ ub)) / ua.shape[0]), 6)


def test_adds_x_pulses():
    n = added()
    assert n > 0, f"`with_xx` adds {n} X pulses."


def test_bet_matches_the_pulses_added():
    n = added()
    assert prediction == min(OPTIONS, key=lambda o: abs(o - n)), (
        f"You bet {prediction}, but `with_xx` adds {n} X pulses."
    )


def test_same_operation():
    overlap = overlap_with_isa()
    assert overlap == 1.0, f"`with_xx` overlaps `isa` by {overlap}: it does not do the same operation."


def test_pulses_of_an_xx_sequence():
    n = added()
    assert n == added_by_xx(), f"`with_xx` adds {n} X pulses, and they are not those of an XX sequence."
