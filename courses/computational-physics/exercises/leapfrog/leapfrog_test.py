from pytest import approx

from leapfrog import leapfrog


def test_one_step_from_rest():
    got = leapfrog(1.0, 0.0, 0.1, 1)
    assert got == approx((0.995, -0.09975), abs=1e-9), (
        f"With x = 1.0, v = 0.0, dt = 0.1 and steps = 1, leapfrog returns {got!r}."
    )


def test_zero_steps_keep_the_state():
    got = leapfrog(0.3, -0.7, 0.1, 0)
    assert got == approx((0.3, -0.7), abs=1e-9), (
        f"With x = 0.3, v = -0.7, dt = 0.1 and steps = 0, leapfrog returns {got!r}."
    )


def test_ten_steps():
    got = leapfrog(1.0, 0.0, 0.1, 10)
    assert got == approx((0.5399512509335086, -0.8406435124348495), abs=1e-9), (
        f"With x = 1.0, v = 0.0, dt = 0.1 and steps = 10, leapfrog returns {got!r}."
    )


def test_start_with_speed():
    got = leapfrog(0.0, 1.0, 0.05, 40)
    assert got == approx((0.9094949470256556, -0.416336317772622), abs=1e-9), (
        f"With x = 0.0, v = 1.0, dt = 0.05 and steps = 40, leapfrog returns {got!r}."
    )


def test_energy_holds_after_many_steps():
    x, v = leapfrog(1.0, 0.0, 0.1, 10000)
    energy = 0.5 * (x**2 + v**2)
    assert energy == approx(0.5, abs=0.005), (
        f"After 10000 steps from x = 1.0, v = 0.0 with dt = 0.1, the energy is {energy:.4f}."
    )
