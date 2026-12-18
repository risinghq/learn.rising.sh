def best_steps(n, trotter, cz_error):
    errors = [
        1 - (1 - error) * (1 - cz_error) ** (n * steps)
        for steps, error in enumerate(trotter, start=1)
    ]
    return errors.index(min(errors)) + 1
