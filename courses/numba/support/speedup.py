"""Helpers the numba course's tests share to time a learner's function and see its threads."""

import time
from statistics import median


def _seconds(function, args):
    start = time.perf_counter()
    function(*args)
    return time.perf_counter() - start


def speedup(reference, candidate, *args, repeat=5, seconds=10):
    """How many times faster `candidate` runs than `reference` on the same `args`.

    The candidate runs once untimed, so Numba's compile time does not count. The two
    run in pairs, one right after the other, so a busy machine slows both alike. The
    median of the pairs counts: the ratio of the two fastest runs does not hold on a
    busy machine, where one of them can get a quiet moment the other never gets. No
    pair starts after `seconds`, so a slow answer still gets its ratio."""
    candidate(*args)
    ratios = []
    deadline = time.perf_counter() + seconds
    while not ratios or (len(ratios) < repeat and time.perf_counter() < deadline):
        slow = _seconds(reference, args)
        ratios.append(slow / _seconds(candidate, args))
    return median(ratios)


def own_share(function, *args):
    """The part of the CPU time of `function(*args)` that the calling thread spends.

    A loop on one thread gives 1, and a `prange` loop on two gives about 0.5. Other
    programs slow every thread of this one alike, so the share holds on a busy machine
    where a speedup or a count of busy cores would not. The function runs once untimed,
    so the compile does not count."""
    function(*args)
    everyone, own = time.process_time(), time.thread_time()
    function(*args)
    everyone, own = time.process_time() - everyone, time.thread_time() - own
    return own / everyone


def cores(function, *args, enough, seconds=10):
    """How many cores `function` keeps busy on average while it runs on `args`.

    It is CPU time over wall time for the whole process, so it is above 1 only when
    threads ran at the same moment. Other programs lower it. The function runs once
    untimed, then again until a run keeps `enough` cores busy or `seconds` pass, and
    the best run counts."""
    function(*args)
    best = 0.0
    deadline = time.perf_counter() + seconds
    while best < enough and time.perf_counter() < deadline:
        wall, cpu = time.perf_counter(), time.process_time()
        function(*args)
        cpu, wall = time.process_time() - cpu, time.perf_counter() - wall
        best = max(best, cpu / wall)
    return best
