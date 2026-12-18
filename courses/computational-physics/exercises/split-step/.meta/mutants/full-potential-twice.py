import numpy as np


def split_step(psi, V, x, dt):
    k = 2 * np.pi * np.fft.fftfreq(len(x), d=x[1] - x[0])
    potential = np.exp(-1j * V * dt)
    kinetic = np.exp(-0.5j * k**2 * dt)
    psi = potential * psi
    psi = np.fft.ifft(kinetic * np.fft.fft(psi))
    return potential * psi
