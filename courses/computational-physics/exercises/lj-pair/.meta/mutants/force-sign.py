def lj_pair(r):
    energy = 4 * (r**-12 - r**-6)
    force = -24 * (2 * r**-13 - r**-7)
    return energy, force
