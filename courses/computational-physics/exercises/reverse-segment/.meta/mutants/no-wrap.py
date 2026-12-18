from math import dist, exp


def reverse_segment(cities, tour, i, j, kT, u):
    a, b = tour[i - 1], tour[i]
    c = tour[j]
    d = tour[j + 1] if j + 1 < len(tour) else tour[j]
    change = (
        dist(cities[a], cities[c])
        + dist(cities[b], cities[d])
        - dist(cities[a], cities[b])
        - dist(cities[c], cities[d])
    )
    if change <= 0 or u < exp(-change / kT):
        return tour[:i] + tour[i : j + 1][::-1] + tour[j + 1 :]
    return tour[:]
