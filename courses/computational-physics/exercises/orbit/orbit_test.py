import math

from pytest import approx

from orbit import orbit

ELLIPSE = (1.25, 0.0, 0.0, 0.8)


def energy(state):
    x, y, vx, vy = state
    return 0.5 * (vx * vx + vy * vy) - 1 / math.hypot(x, y)


def angular_momentum(state):
    x, y, vx, vy = state
    return x * vy - y * vx


def test_circular_orbit_reaches_0_1_after_a_quarter_period():
    got = orbit(1.0, 0.0, 0.0, 1.0, 2 * math.pi / 1000, 250)
    assert math.dist(got[:2], (0.0, 1.0)) < 1e-3, (
        f"With x = 1.0, y = 0.0, vx = 0.0, vy = 1.0, dt = 2π/1000 and steps = 250, "
        f"orbit returns {got!r}."
    )


def test_circular_orbit_returns_to_the_start_after_a_period():
    got = orbit(1.0, 0.0, 0.0, 1.0, 2 * math.pi / 1000, 1000)
    assert math.dist(got[:2], (1.0, 0.0)) < 1e-3, (
        f"With x = 1.0, y = 0.0, vx = 0.0, vy = 1.0, dt = 2π/1000 and steps = 1000, "
        f"orbit returns {got!r}."
    )


def test_energy_holds_at_closest_approach():
    got = orbit(*ELLIPSE, 0.02, 167)
    assert math.hypot(got[0], got[1]) == approx(0.8333, abs=1e-3), (
        f"After half an orbit the planet should be 0.8333 from the sun. With x = 1.25, "
        f"y = 0.0, vx = 0.0, vy = 0.8, dt = 0.02 and steps = 167, orbit returns {got!r}."
    )
    assert energy(got) == approx(energy(ELLIPSE), abs=1.5e-4), (
        f"With x = 1.25, y = 0.0, vx = 0.0, vy = 0.8, dt = 0.02 and steps = 167, "
        f"orbit returns {got!r}."
    )


def test_energy_and_angular_momentum_hold_after_three_orbits():
    got = orbit(*ELLIPSE, 0.02, 1000)
    assert energy(got) == approx(energy(ELLIPSE), abs=1e-4), (
        f"After 1000 steps of dt = 0.02 on the ellipse, orbit returns {got!r}."
    )
    assert angular_momentum(got) == approx(angular_momentum(ELLIPSE), abs=1e-9), (
        f"After 1000 steps of dt = 0.02 on the ellipse, orbit returns {got!r}."
    )
