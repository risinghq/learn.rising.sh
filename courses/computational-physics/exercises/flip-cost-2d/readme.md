# Cost of a flip in two dimensions

In `flip_cost_2d.py`, write `flip_cost_2d(grid, i, j, J)`. `grid` is a list of
rows of `+1` and `-1`. Row `i`, column `j` is the spin. It has four neighbours:
above, below, left and right. The edges wrap, so the top row sits below the
bottom row and the left column sits right of the right column. Return the change
in energy if the spin flips:

`delta E = 2 * J * s * (sum of the four neighbours)`

The grid need not be square.
