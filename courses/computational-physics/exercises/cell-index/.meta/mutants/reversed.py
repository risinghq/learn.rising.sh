import math


def cell_index(r, L, M):
    ix, iy, iz = (math.floor(x / L * M) % M for x in r)
    return (iz * M + iy) * M + ix
