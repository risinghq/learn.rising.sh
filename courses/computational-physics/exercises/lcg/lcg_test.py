import numpy as np

from lcg import lcg


def test_tiny_generator_matches_hand_values():
    got = lcg(1, 5, 1, 16, 4)
    assert np.allclose(got * 16, [6, 15, 12, 13]), (
        "x = 5x + 1 mod 16 from the seed 1 gives 6, 15, 12, 13."
    )


def test_the_seed_is_not_returned():
    got = lcg(3, 1, 1, 10, 2)
    assert np.allclose(got, [0.4, 0.5]), "The first number comes after the first update."


def test_values_lie_in_the_unit_interval():
    got = lcg(12345, 1103515245, 12345, 2**31, 1000)
    assert got.min() >= 0 and got.max() < 1, "Every value is x / m with 0 <= x < m."


def test_large_state_stays_exact():
    got = lcg(1, 65539, 0, 2**31, 3)
    x = (65539 * 65539) % 2**31
    y = (65539 * x) % 2**31
    assert np.isclose(got[2] * 2**31, y, atol=0), "RANDU's third value needs integer arithmetic."


def test_period_of_the_tiny_generator():
    got = np.round(lcg(1, 5, 1, 16, 32) * 16).astype(int)
    assert len(set(got)) == 16 and np.array_equal(got[:16], got[16:]), (
        "a = 5, c = 1, m = 16 visits every state once."
    )


def test_returns_an_array_of_length_n():
    got = lcg(1, 5, 1, 16, 7)
    assert isinstance(got, np.ndarray) and got.shape == (7,), "n values in a NumPy array."


def test_glibc_constants_match_exact_integers():
    got = lcg(42, 1103515245, 12345, 2**31, 50)
    x, want = 42, []
    for _ in range(50):
        x = (1103515245 * x + 12345) % 2**31
        want.append(x / 2**31)
    assert np.array_equal(got, want), "a * x passes 2**53 here, so the state must stay an integer."


def test_state_wraps_after_the_increment():
    got = lcg(1, 1, 9, 10, 3)
    assert np.allclose(got, [0.0, 0.9, 0.8]), (
        "Reduce (a * x + c) mod m together, so the state never equals m."
    )
