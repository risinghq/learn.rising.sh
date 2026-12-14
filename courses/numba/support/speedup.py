"""Helpers the numba course's tests share to time a learner's function against plain Python."""

import time
from math import inf


def _seconds(function, args):
    start = time.perf_counter()
    function(*args)
    return time.perf_counter() - start


def speedup(reference, candidate, *args, repeat=5):
    """How many times faster `candidate` runs than `reference` on the same `args`.

    The candidate runs once untimed, so Numba's compile time does not count. The two
    alternate and each keeps its fastest run, so a busy machine slows both alike and
    the ratio holds where an absolute time limit would not."""
    candidate(*args)
    slow = fast = inf
    for _ in range(repeat):
        slow = min(slow, _seconds(reference, args))
        fast = min(fast, _seconds(candidate, args))
    return slow / fast
