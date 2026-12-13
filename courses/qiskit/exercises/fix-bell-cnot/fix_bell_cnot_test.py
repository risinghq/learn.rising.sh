import numpy as np
from qiskit.quantum_info import Statevector

from fix_bell_cnot import bell


def test_measurement_gives_00_and_11_with_equal_probability():
    probs = Statevector(bell()).probabilities_dict()
    got = {str(k): round(float(v), 3) for k, v in probs.items()}
    assert got == {"00": 0.5, "11": 0.5}, f"`bell()` gives the probabilities {got}."


def test_state_has_the_bell_phase():
    target = Statevector(np.array([1, 0, 0, 1]) / np.sqrt(2))
    assert Statevector(bell()).equiv(target), "`bell()` does not prepare (|00⟩ + |11⟩)/√2."
