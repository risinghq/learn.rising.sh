def cell_index(r, L, M):
    ix, iy, iz = (int(x / L * M) % M for x in r)
    return (ix * M + iy) * M + iz
