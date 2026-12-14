# Simulate random walkers

In `walk.py`, write `walk(steps, walkers, seed)`. Each walker starts at 0 and
takes `steps` steps, each one +1 or -1 with equal chance. Return an integer
NumPy array of shape `(walkers, steps + 1)`: the positions of every walker,
starting with the column of zeros.

Draw the steps from `np.random.default_rng(seed)`, so that the same seed gives
the same walk.
