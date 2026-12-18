import numpy as np


def rdf_histogram(pos, L, nbins, rmax):
    n = len(pos)
    dr = rmax / nbins
    counts = np.zeros(nbins)
    for i in range(n - 1):
        for j in range(i + 1, n):
            d = pos[i] - pos[j]
            d -= L * np.round(d / L)
            r = np.sqrt(d @ d)
            if r < rmax:
                counts[int(r / dr)] += 2
    k = np.arange(nbins)
    ideal = n * (n / L**3) * 4 * np.pi / 3 * ((k + 1) ** 3 - k**3) * dr**3
    return counts / ideal
