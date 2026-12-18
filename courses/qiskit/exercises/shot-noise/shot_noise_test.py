import numpy as np

from shot_noise import shot_noise


def draws(value, shots, n):
    rng = np.random.default_rng(1)
    return np.array([shot_noise(value, shots, rng) for _ in range(n)])


def test_eigenstates_have_no_noise():
    for value in (1.0, -1.0):
        got = draws(value, 400, 200)
        wrong = got[got != value]
        assert wrong.size == 0, (
            f"shot_noise({value}, 400, rng) returned {wrong[0]}: every shot reads {value:+.0f}."
        )


def test_results_sit_on_the_shot_grid():
    got = draws(0.2, 9, 200)
    plus = (got + 1) * 9 / 2
    off = got[np.abs(plus - np.round(plus)) > 1e-9]
    assert off.size == 0, (
        f"shot_noise(0.2, 9, rng) returned {off[0]}: nine shots of ±1 average to one of -1, -7/9, ..., 1."
    )
    assert np.all(np.abs(got) <= 1), f"shot_noise(0.2, 9, rng) returned {got[np.abs(got) > 1][0]}."


def test_mean_is_the_value():
    mean = draws(0.3, 400, 4000).mean()
    assert abs(mean - 0.3) < 0.005, (
        f"shot_noise(0.3, 400, rng) averages {mean:.4f} over 4,000 runs."
    )


def test_spread_shrinks_near_the_edge():
    for value, expected in ((0.0, 0.05), (0.6, 0.04)):
        spread = draws(value, 400, 4000).std()
        assert abs(spread - expected) < 0.1 * expected, (
            f"shot_noise({value}, 400, rng) has a spread of {spread:.4f}; sqrt(1 - v^2) / sqrt(400) is {expected}."
        )
