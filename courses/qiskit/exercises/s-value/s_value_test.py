import numpy as np

from s_value import S_value, evs_chsh


def test_combination_is_zz_minus_zx_plus_xz_plus_xx_per_column():
    evs = np.array([[1.0, 0.5, -1.0], [0.2, 0.1, 0.0], [0.3, -0.4, 0.5], [0.1, 0.2, -0.5]])
    got = np.asarray(S_value(evs))
    expected = evs[0] - evs[1] + evs[2] + evs[3]
    assert got.shape == expected.shape and np.allclose(got, expected), f"With 3 columns it returns {got.tolist()}."


def test_experiment_violates_the_classical_bound():
    S = np.asarray(S_value(evs_chsh))
    assert S.shape == (13,), f"With `evs_chsh` it returns {S.shape[0] if S.ndim else 'one number'} values."
    largest = float(np.abs(S).max())
    assert largest > 2, f"With `evs_chsh`, |S| reaches {round(largest, 2)}."
