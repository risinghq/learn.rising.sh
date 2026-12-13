import numpy as np


def accelerations(positions, masses):
    d = positions[None, :, :] - positions[:, None, :]
    r3 = ((d**2).sum(axis=-1)) ** 1.5
    np.fill_diagonal(r3, np.inf)
    return (masses[None, :, None] * d / r3[:, :, None]).sum(axis=1)


def simulate(positions, velocities, masses, dt, steps):
    positions, velocities = positions.copy(), velocities.copy()
    a = accelerations(positions, masses)
    for _ in range(steps):
        velocities += 0.5 * dt * a
        positions += dt * velocities
        a = accelerations(positions, masses)
        velocities += 0.5 * dt * a
    return positions, velocities


x1 = np.array([-0.97000436, 0.24308753])
v3 = np.array([-0.93240737, -0.86473146])
start = np.array([x1, -x1, [0.0, 0.0]])
period = 6.32591398
end, _ = simulate(start, np.array([-v3 / 2, -v3 / 2, v3]), np.ones(3), period / 633, 633)
print(f"distance from the start after one period: {np.abs(end - start).max():.1e}")
