import numpy as np


def unwrap_path(frames, L):
    steps = np.diff(frames, axis=0)
    steps -= L * np.floor(steps / L)
    return np.concatenate([frames[:1], frames[:1] + np.cumsum(steps, axis=0)])
