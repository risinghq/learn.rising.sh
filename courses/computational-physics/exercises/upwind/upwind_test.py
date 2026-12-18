import numpy as np

from upwind import upwind


def spike(n=10, at=3):
    u = np.zeros(n)
    u[at] = 1.0
    return u


def test_courant_one_shifts_exactly():
    got = upwind(spike(), 1.0, 2)
    assert np.allclose(got, spike(at=5)), "At Courant 1 the spike moves one cell per step."


def test_negative_courant_moves_left():
    got = upwind(spike(), -1.0, 2)
    assert np.allclose(got, spike(at=1)), "A negative speed carries the spike toward lower indices."


def test_half_courant_smears_the_spike():
    got = upwind(spike(), 0.5, 1)
    want = np.zeros(10)
    want[3], want[4] = 0.5, 0.5
    assert np.allclose(got, want), "One step at Courant 0.5 splits the spike between two cells."


def test_negative_half_courant_smears_the_other_way():
    got = upwind(spike(), -0.5, 1)
    want = np.zeros(10)
    want[3], want[2] = 0.5, 0.5
    assert np.allclose(got, want), "With negative speed the spike leaks to the lower neighbour."


def test_the_ends_wrap_around():
    got = upwind(spike(at=9), 1.0, 1)
    assert np.allclose(got, spike(at=0)), "The grid is periodic: cell 9 feeds cell 0."


def test_the_total_is_kept():
    rng = np.random.default_rng(4)
    u = rng.random(30)
    assert abs(upwind(u, 0.7, 25).sum() - u.sum()) < 1e-9, "Upwind conserves the sum of u."


def test_no_new_extremes():
    rng = np.random.default_rng(5)
    u = rng.random(30)
    got = upwind(u, 0.9, 40)
    assert got.max() <= u.max() + 1e-12 and got.min() >= u.min() - 1e-12, (
        "For a Courant number up to 1 the new values are averages, so no value can pass the old extremes."
    )


def test_a_constant_stays_constant():
    got = upwind(np.full(8, 2.5), 0.6, 5)
    assert np.allclose(got, 2.5), "A flat profile has nothing to carry."


def test_input_is_not_changed():
    u = spike()
    upwind(u, 0.5, 3)
    assert np.array_equal(u, spike()), "Return a new array; leave the input alone."


def test_zero_steps_returns_the_input_values():
    assert np.allclose(upwind(spike(), 0.5, 0), spike()), "Zero steps change nothing."
