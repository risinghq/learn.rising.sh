TROTTER_4 = [0.981, 0.767, 0.321, 0.168, 0.103, 0.0691, 0.0496, 0.0374, 0.0292, 0.0234]


def best_steps(n, trotter, cz_error):
    """Return the step count r, from 1, with the smallest total error."""
    # TODO: combine the Trotter error of each r with the error of its 2(n - 1)r CZ
    return 0


print(best_steps(4, TROTTER_4, 0.0039))
