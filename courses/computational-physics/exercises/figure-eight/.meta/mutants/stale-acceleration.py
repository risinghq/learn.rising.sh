import numpy as np


def accelerations(positions, masses):
    d = positions[None, :, :] - positions[:, None, :]
    r3 = ((d**2).sum(axis=-1)) ** 1.5
    np.fill_diagonal(r3, np.inf)
    return (masses[None, :, None] * d / r3[:, :, None]).sum(axis=1)


def simulate(positions, velocities, masses, dt, steps):
    positions, velocities = positions.copy(), velocities.copy()
    for _ in range(steps):
        a = accelerations(positions, masses)
        velocities += 0.5 * dt * a
        positions += dt * velocities
        velocities += 0.5 * dt * a
    return positions, velocities
