TROTTER_4 = [0.981, 0.767, 0.321, 0.168, 0.103, 0.0691, 0.0496, 0.0374, 0.0292, 0.0234]


def best_steps(n, trotter, cz_error):
    """Return the step count r, from 1, with the smallest total error."""
    errors = [
        1 - (1 - error) * (1 - cz_error) ** (2 * (n - 1) * steps)
        for steps, error in enumerate(trotter, start=1)
    ]
    return errors.index(min(errors)) + 1


print(best_steps(4, TROTTER_4, 0.0039))
