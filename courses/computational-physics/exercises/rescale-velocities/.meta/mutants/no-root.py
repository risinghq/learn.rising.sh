def rescale_velocities(v, T_target):
    T = (v**2).sum() / (3 * len(v))
    return v * (T_target / T)
