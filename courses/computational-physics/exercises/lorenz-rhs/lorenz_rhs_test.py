from pytest import approx

from lorenz_rhs import lorenz


def test_at_the_origin():
    got = lorenz([0.0, 0.0, 0.0])
    assert got == approx([0.0, 0.0, 0.0]), f"At the origin, lorenz returns {got!r}."


def test_a_generic_point():
    got = lorenz([1.0, 2.0, 3.0])
    assert got == approx([10.0, 23.0, 2 - 8.0]), f"At [1, 2, 3], lorenz returns {got!r}."


def test_the_start_of_the_lesson():
    got = lorenz([1.0, 1.0, 1.0])
    assert got == approx([0.0, 26.0, 1 - 8 / 3]), f"At [1, 1, 1], lorenz returns {got!r}."


def test_other_parameters():
    got = lorenz([2.0, -1.0, 4.0], sigma=3.0, rho=5.0, beta=1.0)
    assert got == approx([-9.0, 2 * (5 - 4) + 1, -2 - 4.0]), (
        f"At [2, -1, 4] with sigma = 3, rho = 5 and beta = 1, lorenz returns {got!r}."
    )
