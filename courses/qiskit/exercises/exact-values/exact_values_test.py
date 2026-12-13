import numpy as np

from exact_values import exact, prediction


def test_bet_is_the_three_exact_values():
    assert isinstance(prediction, (list, tuple)) and len(prediction) == 3, (
        "Write a list of three numbers in `prediction`, one for each value of `theta`."
    )
    assert np.allclose(prediction, exact, atol=0.05), (
        f"Your bet {list(prediction)} does not match what Estimator computes. "
        "Compute each value from the state the circuit leaves for that `theta`."
    )


def test_same_program():
    got = np.round(exact, 3).tolist()
    assert np.allclose(got, [4, 2 + np.sqrt(3), 2], atol=1e-3), (
        f"`exact` is now {got}; the circuit, the observable or the values of the lesson changed."
    )
