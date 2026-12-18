import math

from pytest import approx

from steady_amplitude import steady_amplitude


def formula(w, b):
    return 1 / math.sqrt((1 - w * w) ** 2 + (b * w) ** 2)


def test_on_resonance():
    got = steady_amplitude(1.0, 0.2)
    assert got == approx(5.0, rel=1e-3), (
        f"With w = 1.0 and b = 0.2 the swing should settle at 5.0, got {got!r}."
    )


def test_below_resonance():
    got = steady_amplitude(0.5, 0.2)
    assert got == approx(formula(0.5, 0.2), rel=1e-3), (
        f"With w = 0.5 and b = 0.2 the swing should be {formula(0.5, 0.2):.4f}, got {got!r}."
    )


def test_above_resonance():
    got = steady_amplitude(2.0, 0.5)
    assert got == approx(formula(2.0, 0.5), rel=1e-3), (
        f"With w = 2.0 and b = 0.5 the swing should be {formula(2.0, 0.5):.4f}, got {got!r}."
    )


def test_light_friction():
    got = steady_amplitude(0.9, 0.1)
    assert got == approx(formula(0.9, 0.1), rel=1e-3), (
        f"With w = 0.9 and b = 0.1 the swing should be {formula(0.9, 0.1):.4f}, got {got!r}."
    )
