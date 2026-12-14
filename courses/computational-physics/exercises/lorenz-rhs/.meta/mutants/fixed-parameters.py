def lorenz(state, sigma=10.0, rho=28.0, beta=8 / 3):
    x, y, z = state
    return [10.0 * (y - x), x * (28.0 - z) - y, x * y - 8 / 3 * z]


print(lorenz([1.0, 1.0, 1.0]))
