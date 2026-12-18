import math


def submitted_shots(precision, noise_factors=(), trex=False):
    """Shots the Estimator submits for one circuit and one observable."""
    shots = math.ceil(1 / precision**2)
    if not noise_factors and not trex:
        return shots
    per_twirl = max(64, math.ceil(shots / 32))
    twirls = math.ceil(shots / per_twirl)
    repetitions = max(1, len(noise_factors)) + int(trex)
    return per_twirl * twirls * repetitions


print("level 0:", submitted_shots(1 / 64))
print("level 1:", submitted_shots(1 / 64, trex=True))
print("level 2:", submitted_shots(1 / 64, noise_factors=(1, 3, 5), trex=True))
