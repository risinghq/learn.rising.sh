import numpy as np


def crank_nicolson_step(temps, eta):
    eta = eta / 2
    n = len(temps)
    left = np.zeros((n, n))
    right = np.zeros(n)
    left[0, 0] = left[-1, -1] = 1.0
    right[0], right[-1] = temps[0], temps[-1]
    for i in range(1, n - 1):
        left[i, i - 1] = left[i, i + 1] = -eta / 2
        left[i, i] = 1 + eta
        right[i] = (1 - eta) * temps[i] + eta / 2 * (temps[i + 1] + temps[i - 1])
    return [float(x) for x in np.linalg.solve(left, right)]
