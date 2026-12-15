# Random walkers

In `random_walk.py`, write `final_positions(walkers, steps, seed)`. Each of
`walkers` walkers starts at 0 and takes `steps` steps, each +1 or -1 with equal
chance. Return an integer array with the final position of every walker.

The same `seed` must give the same result. After `steps` steps the positions
spread out with a standard deviation of $\sqrt{\text{steps}}$.

The grade asks for 3 times the speed of a plain Python loop and checks that
`final_positions` stays compiled.
