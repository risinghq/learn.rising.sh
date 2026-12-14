def lorenz(state, sigma=10.0, rho=28.0, beta=8 / 3):
    x, y, z = state
    return [sigma * (x - y), x * (rho - z) - y, x * y - beta * z]


print(lorenz([1.0, 1.0, 1.0]))
