import numpy as np
from pytest import approx

from pair_energy import energy
from speedup import speedup

TARGET = 100
"""@njit runs this loop about 300 times as fast; vectorised NumPy reaches about 20."""


def plain(x):
    total = 0.0
    for i in range(len(x)):
        for j in range(i + 1, len(x)):
            total += 1.0 / abs(x[i] - x[j])
    return total


def test_three_charges_sum_each_pair_once():
    got = energy(np.array([0.0, 1.0, 3.0]))
    assert got == approx(1 / 1 + 1 / 3 + 1 / 2), (
        f"Charges at 0, 1 and 3 are 1, 3 and 2 apart, so the energy is "
        f"1 + 1/3 + 1/2 ≈ 1.833. energy returns {got!r}."
    )


def test_a_lone_charge_has_no_energy():
    got = energy(np.array([4.0]))
    assert got == approx(0.0), f"One charge has no pairs. energy returns {got!r}."


def test_scattered_charges_match_plain_python():
    x = np.random.default_rng(1).random(50)
    got = energy(x)
    assert got == approx(plain(x)), (
        f"For 50 random charges the energy is {plain(x):.6f}. energy returns {got!r}."
    )


def test_runs_a_hundred_times_faster_than_plain_python():
    x = np.random.default_rng(2).random(1000)
    ratio = speedup(plain, energy, x)
    assert ratio >= TARGET, (
        f"energy runs {ratio:.0f} times as fast as plain Python on 1,000 charges; "
        f"it needs {TARGET}. Compile it with @njit."
    )
