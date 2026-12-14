import numpy as np


def walk(steps, walkers, seed):
    rng = np.random.default_rng(seed)
    moves = rng.choice([0, 1], size=(walkers, steps))
    start = np.zeros((walkers, 1), dtype=int)
    return np.concatenate([start, np.cumsum(moves, axis=1)], axis=1)


print(walk(5, 2, 0))
