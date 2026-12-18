def lj_pair(r):
    energy = 4 * (r**-12 - r**-6)
    force = 24 * (2 * r**-12 - r**-6)
    return energy, force
