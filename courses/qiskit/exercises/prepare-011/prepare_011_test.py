import numpy as np
from qiskit.quantum_info import Statevector

from prepare_011 import prepared


def test_state_is_011():
    probs = Statevector(prepared).probabilities_dict()
    assert np.isclose(probs.get("011", 0), 1), f"The state is now {[str(k) for k in probs]}. Aim for `011`: q₀ = 1, q₁ = 1 and q₂ = 0."


def test_index_three_without_phase():
    vector = Statevector(prepared).data
    top = int(np.argmax(abs(vector)))
    assert vector.shape == (8,) and np.isclose(vector[3], 1), (
        f"`prepared` has {vector.shape[0]} amplitudes; the largest, {np.round(vector[top], 3)}, is at index {top}."
    )
