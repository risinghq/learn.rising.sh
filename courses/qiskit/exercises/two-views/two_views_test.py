import numpy as np

from two_views import evs, prediction


def test_bet_is_the_three_expectation_values():
    assert isinstance(prediction, (list, tuple)) and len(prediction) == 3, (
        "Write a list of three numbers in `prediction`: <ZZ>, <ZI> and <XX>."
    )
    assert np.allclose(prediction, evs, atol=0.05), (
        f"Your bet {list(prediction)} does not match what Estimator computes. "
        "Think about what each observable gives on a state where the two qubits always agree."
    )


def test_same_state():
    got = np.round(evs, 3).tolist()
    assert np.allclose(got, [1, 0, 1]), f"`evs` is now {got}; the circuit or the observables changed."
