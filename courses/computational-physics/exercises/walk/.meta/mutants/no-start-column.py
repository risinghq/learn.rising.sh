import numpy as np


def walk(steps, walkers, seed):
    rng = np.random.default_rng(seed)
    moves = rng.choice([-1, 1], size=(walkers, steps))
    return np.cumsum(moves, axis=1)


print(walk(5, 2, 0))
