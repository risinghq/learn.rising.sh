import numpy as np


def spans(grid):
    return bool(grid[0].any() and grid[-1].any())
