from math import dist, exp


def reverse_segment(cities, tour, i, j, kT, u):
    return tour[:i] + tour[i : j + 1][::-1] + tour[j + 1 :]
