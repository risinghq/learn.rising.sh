import numpy as np


def rebuild_needed(now, built, L, skin):
    d = now - built
    return bool(((d**2).sum(axis=1) > (skin / 2) ** 2).any())
