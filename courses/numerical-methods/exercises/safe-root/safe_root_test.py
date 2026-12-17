import math

import pytest

from safe_root import safe_root


def counted(f, calls):
    def wrapper(x):
        calls.append(x)
        return f(x)

    return wrapper


def test_finds_the_square_root_of_two():
    got = safe_root(lambda x: x**2 - 2, lambda x: 2 * x, 0.0, 2.0, 1e-12)
    assert got == pytest.approx(math.sqrt(2), abs=1e-10), (
        f"The root of x^2 - 2 between 0 and 2 is {math.sqrt(2)}. safe_root returns {got}."
    )


def test_survives_the_arctangent_runaway():
    got = safe_root(math.atan, lambda x: 1 / (1 + x**2), -2.0, 5.0, 1e-12)
    assert got == pytest.approx(0, abs=1e-10), (
        "The arctangent's root is 0. Newton's method from the midpoint 1.5 runs "
        f"away, so the bracket must hold the guesses. safe_root returns {got}."
    )


def test_finds_the_cubic_root():
    got = safe_root(lambda x: x**3 - 2 * x + 2, lambda x: 3 * x**2 - 2, -3.0, 1.0, 1e-12)
    assert got == pytest.approx(-1.7692923542386314, abs=1e-10), (
        f"x^3 - 2x + 2 has its root at -1.76929235 between -3 and 1. safe_root returns {got}."
    )


def test_survives_a_flat_tangent():
    got = safe_root(lambda x: x**3 - 3 * x - 3, lambda x: 3 * x**2 - 3, -1.0, 3.0, 1e-12)
    assert got == pytest.approx(2.1038034027355366, abs=1e-10), (
        "x^3 - 3x - 3 has its root at 2.10380340. Its slope is zero at the "
        f"midpoint 1, so a Newton step from there divides by zero. safe_root returns {got}."
    )


def test_is_faster_than_bisection():
    calls = []
    safe_root(counted(lambda x: x**2 - 2, calls), counted(lambda x: 2 * x, calls), 0.0, 2.0, 1e-12)
    assert len(calls) <= 20, (
        "Bisection needs 43 calls to reach 1e-12 on x^2 - 2 between 0 and 2; "
        f"Newton steps need about 14 calls to f and df together. safe_root made {len(calls)}."
    )


def test_raises_without_a_sign_change():
    with pytest.raises(ValueError):
        safe_root(lambda x: (x - 1) ** 2, lambda x: 2 * (x - 1), 0.0, 3.0, 1e-12)
