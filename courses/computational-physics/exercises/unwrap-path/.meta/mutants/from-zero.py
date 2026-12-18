import numpy as np


def unwrap_path(frames, L):
    steps = np.diff(frames, axis=0)
    steps -= L * np.round(steps / L)
    return np.concatenate([np.zeros_like(frames[:1]), np.cumsum(steps, axis=0)])
