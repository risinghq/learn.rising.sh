def submitted_shots(precision, noise_factors=(), trex=False):
    """Shots the Estimator submits for one circuit and one observable."""
    return 0  # TODO: shots for the precision, then twirls, then repetitions


print("level 0:", submitted_shots(1 / 64))
print("level 1:", submitted_shots(1 / 64, trex=True))
print("level 2:", submitted_shots(1 / 64, noise_factors=(1, 3, 5), trex=True))
