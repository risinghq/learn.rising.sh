# Jacobi sweep

In `jacobi_sweep.py`, write `jacobi_sweep(grid)`. The grid is a list of rows of
potential values. Return a new grid in which every interior point is the average
of its four neighbours in the old grid. The outer ring of points holds the
boundary and stays as it is.

The input grid must not change. Every new value uses old values only.
