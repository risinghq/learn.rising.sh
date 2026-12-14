from pytest import approx

from order import observed_order


def test_euler_is_first_order():
    got = observed_order("euler")
    assert got == approx(1.0, abs=0.05), f"For euler, observed_order returns {got!r}."


def test_leapfrog_is_second_order():
    got = observed_order("leapfrog")
    assert got == approx(2.0, abs=0.05), f"For leapfrog, observed_order returns {got!r}."


def test_a_coarser_step_still_finds_the_order():
    got = observed_order("leapfrog", dt=0.05)
    assert got == approx(2.0, abs=0.1), (
        f"For leapfrog with dt = 0.05, observed_order returns {got!r}."
    )
