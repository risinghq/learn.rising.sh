import numpy as np


def split_step(psi, V, x, dt):
    k = 2 * np.pi * np.fft.fftfreq(len(x), d=x[1] - x[0])
    return np.fft.ifft(np.exp(-0.5j * k**2 * dt) * np.fft.fft(psi))
