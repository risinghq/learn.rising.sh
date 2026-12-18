def informative_difference(ideal, noisy):
    # TODO: skip the observables whose ideal value is 0
    return 100 * sum(abs(i - r) for i, r in zip(ideal, noisy)) / len(ideal)
