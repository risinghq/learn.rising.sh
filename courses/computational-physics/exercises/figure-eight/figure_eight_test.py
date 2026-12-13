import numpy as np
from pytest import approx

from figure_eight import simulate

X1 = np.array([-0.97000436, 0.24308753])
V3 = np.array([-0.93240737, -0.86473146])
PERIOD = 6.32591398
MASSES = np.ones(3)


def start():
    return np.array([X1, -X1, [0.0, 0.0]]), np.array([-V3 / 2, -V3 / 2, V3])


def energy(positions, velocities, masses):
    kinetic = 0.5 * (masses * (velocities**2).sum(axis=1)).sum()
    i, j = np.triu_indices(len(masses), 1)
    r = np.linalg.norm(positions[i] - positions[j], axis=1)
    return kinetic - (masses[i] * masses[j] / r).sum()


def test_one_step_of_two_bodies():
    positions = np.array([[0.0, 0.0], [2.0, 0.0]])
    velocities = np.zeros((2, 2))
    got = simulate(positions, velocities, np.ones(2), 0.1, 1)
    assert np.asarray(got[0]) == approx(np.array([[0.00125, 0.0], [1.99875, 0.0]])), (
        f"Two unit masses at rest at (0, 0) and (2, 0), one step of dt = 0.1, should "
        f"move each 0.00125 toward the other. simulate returns {got!r}."
    )


def test_each_body_takes_the_next_place_after_a_third_of_the_period():
    positions, velocities = start()
    got, _ = simulate(positions, velocities, MASSES, PERIOD / 633, 211)
    off = np.abs(np.asarray(got) - np.roll(positions, -1, axis=0)).max()
    assert off < 1e-3, (
        f"After 211 steps of PERIOD / 633, body 1 should sit where body 2 started, body 2 "
        f"where body 3 started and body 3 where body 1 started; they are {off:.3g} off "
        f"at {np.asarray(got).tolist()}."
    )


def test_the_eight_closes_after_one_period():
    positions, velocities = start()
    got, _ = simulate(positions, velocities, MASSES, PERIOD / 633, 633)
    off = np.abs(np.asarray(got) - positions).max()
    assert off < 1e-3, (
        f"After one period in 633 steps the bodies should be back within 0.001 of the "
        f"start; they are {off:.3g} off at {np.asarray(got).tolist()}."
    )


def test_energy_and_momentum_hold_over_three_periods():
    positions, velocities = start()
    got = simulate(positions, velocities, MASSES, PERIOD / 633, 3 * 633)
    drift = energy(*got, MASSES) - energy(positions, velocities, MASSES)
    momentum = np.asarray(got[1]).sum(axis=0)
    assert abs(drift) < 1e-6, (
        f"Over three periods of the figure eight the energy changed by {drift:.3g}."
    )
    assert momentum == approx(np.zeros(2), abs=1e-12), (
        f"Over three periods the total momentum became {momentum.tolist()}; it starts at zero."
    )


def test_the_given_arrays_stay_unchanged():
    positions, velocities = start()
    simulate(positions, velocities, MASSES, PERIOD / 633, 10)
    before = start()
    assert np.array_equal(positions, before[0]) and np.array_equal(velocities, before[1]), (
        f"simulate changed the caller's arrays: positions are now {positions.tolist()} "
        f"and velocities {velocities.tolist()}."
    )
