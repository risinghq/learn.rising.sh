def next_step_size(h, error, tol):
    factor = 0.9 * (tol / error) ** 0.2
    return h * max(0.2, factor)
