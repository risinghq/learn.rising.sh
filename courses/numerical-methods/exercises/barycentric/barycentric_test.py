from math import cos, pi, sin

from pytest import approx

from barycentric import evaluate, weights


def test_weights_of_three_points():
    got = weights([0.0, 1.0, 2.0])
    assert got == approx([0.5, -1.0, 0.5]), (
        f"Point 1 gives 1 / ((1 - 0) (1 - 2)) = -1, and the ends give 0.5. weights returns {got}."
    )


def test_a_parabola_is_recovered_from_three_points():
    xs = [0.0, 1.0, 2.0]
    got = evaluate(xs, [1.0, 3.0, 7.0], weights(xs), 3.0)
    assert got == approx(13.0), (
        f"The points lie on x^2 + x + 1, which is 13 at 3. evaluate returns {got}."
    )


def test_returns_the_value_at_a_point():
    xs, ys = [0.0, 1.0, 3.0, 4.0], [2.0, -1.0, 5.0, 0.5]
    w = weights(xs)
    for xi, yi in zip(xs, ys):
        got = evaluate(xs, ys, w, xi)
        assert got == yi, f"At x = {xi} the formula divides by zero, so return {yi}. evaluate returns {got}."


def test_scaling_the_weights_changes_nothing():
    xs, ys = [0.0, 1.0, 3.0, 4.0], [2.0, -1.0, 5.0, 0.5]
    w = weights(xs)
    a = evaluate(xs, ys, w, 2.5)
    b = evaluate(xs, ys, [1000 * wi for wi in w], 2.5)
    assert a == approx(b), f"A common factor in the weights must cancel: {a} against {b}."


def test_a_thousand_chebyshev_points():
    n = 1000
    xs = [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
    ys = [1 / (1 + 25 * x**2) for x in xs]
    w = [(-1) ** i * sin((2 * i + 1) * pi / (2 * n)) for i in range(n)]
    for x in (-0.9, 0.0, 0.31, 0.77):
        got = evaluate(xs, ys, w, x)
        exact = 1 / (1 + 25 * x**2)
        assert got == approx(exact, abs=1e-12), (
            f"1000 Chebyshev points match Runge's function closely. At {x} evaluate returns {got}, not {exact}."
        )
