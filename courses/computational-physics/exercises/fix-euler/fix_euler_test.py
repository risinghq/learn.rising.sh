from pytest import approx

from fix_euler import euler


def energy(state):
    x, v = state
    return 0.5 * (x**2 + v**2)


def test_one_step():
    got = euler(1.0, 1.0, 0.1, 1)
    assert got == approx((1.1, 0.9), abs=1e-9), (
        f"With x = 1.0, v = 1.0, dt = 0.1 and steps = 1, euler returns {got!r}."
    )


def test_energy_grows_to_1_3524_in_100_steps():
    got = euler(1.0, 0.0, 0.1, 100)
    assert energy(got) == approx(1.3524069, abs=1e-5), (
        f"With x = 1.0, v = 0.0, dt = 0.1 and steps = 100, euler returns {got!r}."
    )


def test_ten_steps():
    got = euler(1.0, 0.0, 0.1, 10)
    assert got == approx((0.5707904498999999, -0.8825080100000001), abs=1e-9), (
        f"With x = 1.0, v = 0.0, dt = 0.1 and steps = 10, euler returns {got!r}."
    )


def test_energy_with_a_small_step():
    got = euler(1.0, 0.0, 0.01, 1000)
    assert energy(got) == approx(0.5525827, abs=1e-5), (
        f"With x = 1.0, v = 0.0, dt = 0.01 and steps = 1000, euler returns {got!r}."
    )
