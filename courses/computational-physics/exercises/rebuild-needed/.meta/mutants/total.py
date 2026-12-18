import numpy as np


def rebuild_needed(now, built, L, skin):
    d = now - built
    d -= L * np.round(d / L)
    return bool(((d**2).sum(axis=1).sum() > (skin / 2) ** 2).any())
