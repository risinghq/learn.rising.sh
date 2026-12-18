def next_step_size(h, error, tol):
    factor = 0.9 * (error / tol) ** 0.2
    return h * min(5.0, max(0.2, factor))
