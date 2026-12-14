import numpy as np


def escape_time(re, im, limit):
    c = re[None, :] + 1j * im[:, None]
    z = np.zeros_like(c)
    count = np.full(c.shape, limit)
    alive = np.ones(c.shape, bool)
    for n in range(1, limit + 1):
        z[alive] = z[alive] ** 2 + c[alive]
        out = alive & (np.abs(z) > 2)
        count[out] = n
        alive &= ~out
    return count


print(escape_time(np.array([-2.0, 0.0, 1.0]), np.array([0.0]), 20))
